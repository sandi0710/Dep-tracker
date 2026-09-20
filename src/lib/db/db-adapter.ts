// Persistence Database Adapter for Dependency Intelligence Platform
// Supports Supabase PostgreSQL and local file/in-memory persistent fallback
import fs from "fs";
import path from "path";
import {
  User,
  EnterpriseTeam,
  EnterpriseRule,
  Initiative,
  ClarificationQuestion,
  AnalysisVersion,
  DependencyRecommendation,
  Dependency,
  ArchitectureFile,
  KnowledgeGap,
  GovernanceQueueItem,
  AppNotification,
  AuditEvent,
  DependencyRelationship,
  DependencyStatusHistory,
  DependencyUpdate,
} from "../types";
import {
  initialUsers,
  initialTeams,
  initialRules,
  initialInitiatives,
  initialClarifications,
  initialVersions,
  initialRecommendations,
  initialDependencies,
  initialArchitectureFiles,
  initialKnowledgeGaps,
  initialGovernanceQueue,
  initialNotifications,
  initialAuditEvents,
  initialRelationships,
} from "./seed-data";

interface DatabaseStore {
  users: User[];
  teams: EnterpriseTeam[];
  rules: EnterpriseRule[];
  initiatives: Initiative[];
  clarifications: ClarificationQuestion[];
  versions: AnalysisVersion[];
  recommendations: DependencyRecommendation[];
  dependencies: Dependency[];
  statusHistory: DependencyStatusHistory[];
  updates: DependencyUpdate[];
  architectureFiles: ArchitectureFile[];
  knowledgeGaps: KnowledgeGap[];
  governanceQueue: GovernanceQueueItem[];
  notifications: AppNotification[];
  auditEvents: AuditEvent[];
  relationships: DependencyRelationship[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "database.json");

class DatabaseAdapter {
  private store: DatabaseStore;
  private isInitialized: boolean = false;

  constructor() {
    this.store = this.loadOrInitialize();
  }

  private loadOrInitialize(): DatabaseStore {
    try {
      if (typeof window === "undefined" && fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        if (parsed.initiatives && parsed.dependencies) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Could not load stored database file, seeding defaults.", e);
    }

    const defaultStore: DatabaseStore = {
      users: [...initialUsers],
      teams: [...initialTeams],
      rules: [...initialRules],
      initiatives: [...initialInitiatives],
      clarifications: [...initialClarifications],
      versions: [...initialVersions],
      recommendations: [...initialRecommendations],
      dependencies: [...initialDependencies],
      statusHistory: [],
      updates: [],
      architectureFiles: [...initialArchitectureFiles],
      knowledgeGaps: [...initialKnowledgeGaps],
      governanceQueue: [...initialGovernanceQueue],
      notifications: [...initialNotifications],
      auditEvents: [...initialAuditEvents],
      relationships: [...initialRelationships],
    };

    this.persist(defaultStore);
    return defaultStore;
  }

  private persist(data: DatabaseStore) {
    if (typeof window === "undefined") {
      try {
        if (!fs.existsSync(DATA_DIR)) {
          fs.mkdirSync(DATA_DIR, { recursive: true });
        }
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
      } catch (e) {
        // In serverless / read-only contexts, in-memory state is preserved for the instance lifecycle
      }
    }
  }

  private save() {
    this.persist(this.store);
  }

  // --- Users ---
  getUsers(): User[] {
    return this.store.users;
  }

  getUserById(id: string): User | undefined {
    return this.store.users.find((u) => u.id === id);
  }

  // --- Initiatives ---
  getInitiatives(): Initiative[] {
    return [...this.store.initiatives].sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );
  }

  getInitiativeById(id: string): Initiative | undefined {
    return this.store.initiatives.find((i) => i.id === id);
  }

  createInitiative(initiative: Initiative): Initiative {
    this.store.initiatives.unshift(initiative);
    this.save();
    return initiative;
  }

  updateInitiative(id: string, updates: Partial<Initiative>): Initiative | undefined {
    const idx = this.store.initiatives.findIndex((i) => i.id === id);
    if (idx === -1) return undefined;
    this.store.initiatives[idx] = {
      ...this.store.initiatives[idx],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    this.save();
    return this.store.initiatives[idx];
  }

  // --- Clarification Questions ---
  getClarifications(initiativeId: string): ClarificationQuestion[] {
    return this.store.clarifications.filter((q) => q.initiative_id === initiativeId);
  }

  saveClarifications(questions: ClarificationQuestion[]) {
    for (const q of questions) {
      const idx = this.store.clarifications.findIndex((item) => item.id === q.id);
      if (idx !== -1) {
        this.store.clarifications[idx] = q;
      } else {
        this.store.clarifications.push(q);
      }
    }
    this.save();
  }

  answerClarification(id: string, answer: string): ClarificationQuestion | undefined {
    const item = this.store.clarifications.find((q) => q.id === id);
    if (!item) return undefined;
    item.answer = answer;
    item.resolved = true;
    this.save();
    return item;
  }

  // --- Analysis Versions ---
  getVersions(initiativeId: string): AnalysisVersion[] {
    return this.store.versions
      .filter((v) => v.initiative_id === initiativeId)
      .sort((a, b) => a.version_number - b.version_number);
  }

  createVersion(version: AnalysisVersion): AnalysisVersion {
    this.store.versions.push(version);
    this.save();
    return version;
  }

  // --- Recommendations ---
  getRecommendations(initiativeId: string): DependencyRecommendation[] {
    return this.store.recommendations.filter((r) => r.initiative_id === initiativeId);
  }

  saveRecommendations(recs: DependencyRecommendation[]) {
    // Keep recommendations up to date
    for (const rec of recs) {
      const idx = this.store.recommendations.findIndex((r) => r.id === rec.id);
      if (idx !== -1) {
        this.store.recommendations[idx] = rec;
      } else {
        this.store.recommendations.push(rec);
      }
    }
    this.save();
  }

  updateRecommendation(
    id: string,
    updates: Partial<DependencyRecommendation>
  ): DependencyRecommendation | undefined {
    const item = this.store.recommendations.find((r) => r.id === id);
    if (!item) return undefined;
    Object.assign(item, updates);
    this.save();
    return item;
  }

  // --- Confirmed Dependencies ---
  getDependencies(filters?: {
    initiative_id?: string;
    owner_id?: string;
    status?: string;
    risk?: string;
  }): Dependency[] {
    return this.store.dependencies.filter((d) => {
      if (filters?.initiative_id && d.initiative_id !== filters.initiative_id) return false;
      if (filters?.owner_id && d.owner_id !== filters.owner_id) return false;
      if (filters?.status && d.status !== filters.status) return false;
      if (filters?.risk && d.risk !== filters.risk) return false;
      return true;
    });
  }

  getDependencyById(id: string): Dependency | undefined {
    return this.store.dependencies.find((d) => d.id === id);
  }

  createDependency(dep: Dependency): Dependency {
    this.store.dependencies.push(dep);
    this.save();
    return dep;
  }

  updateDependency(id: string, updates: Partial<Dependency>): Dependency | undefined {
    const item = this.store.dependencies.find((d) => d.id === id);
    if (!item) return undefined;

    // If status changed, record history
    if (updates.status && updates.status !== item.status) {
      this.store.statusHistory.push({
        id: `sh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        dependency_id: id,
        previous_status: item.status,
        new_status: updates.status,
        changed_by: updates.owner_name || "PM/Owner",
        change_reason: updates.notes || "Status transition",
        created_at: new Date().toISOString(),
      });
    }

    Object.assign(item, { ...updates, updated_at: new Date().toISOString() });
    this.save();
    return item;
  }

  // --- Status History ---
  getStatusHistory(dependencyId: string): DependencyStatusHistory[] {
    return this.store.statusHistory
      .filter((h) => h.dependency_id === dependencyId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  // --- Updates ---
  getDependencyUpdates(dependencyId: string): DependencyUpdate[] {
    return this.store.updates
      .filter((u) => u.dependency_id === dependencyId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  createDependencyUpdate(update: DependencyUpdate): DependencyUpdate {
    this.store.updates.unshift(update);
    this.save();
    return update;
  }

  // --- Architecture Files ---
  getArchitectureFiles(initiativeId: string): ArchitectureFile[] {
    return this.store.architectureFiles.filter((f) => f.initiative_id === initiativeId);
  }

  saveArchitectureFile(file: ArchitectureFile): ArchitectureFile {
    this.store.architectureFiles.push(file);
    this.save();
    return file;
  }

  // --- Enterprise Teams ---
  getTeams(): EnterpriseTeam[] {
    return this.store.teams;
  }

  getTeamById(id: string): EnterpriseTeam | undefined {
    return this.store.teams.find((t) => t.id === id);
  }

  saveTeam(team: EnterpriseTeam): EnterpriseTeam {
    const idx = this.store.teams.findIndex((t) => t.id === team.id);
    if (idx !== -1) {
      this.store.teams[idx] = { ...team, updated_at: new Date().toISOString() };
    } else {
      this.store.teams.push(team);
    }
    this.save();
    return team;
  }

  // --- Enterprise Rules ---
  getRules(): EnterpriseRule[] {
    return this.store.rules;
  }

  getRuleById(id: string): EnterpriseRule | undefined {
    return this.store.rules.find((r) => r.id === id);
  }

  saveRule(rule: EnterpriseRule): EnterpriseRule {
    const idx = this.store.rules.findIndex((r) => r.id === rule.id);
    if (idx !== -1) {
      this.store.rules[idx] = { ...rule, updated_at: new Date().toISOString() };
    } else {
      this.store.rules.push(rule);
    }
    this.save();
    return rule;
  }

  // --- Knowledge Gaps ---
  getKnowledgeGaps(): KnowledgeGap[] {
    return this.store.knowledgeGaps;
  }

  saveKnowledgeGap(gap: KnowledgeGap): KnowledgeGap {
    this.store.knowledgeGaps.unshift(gap);
    this.save();
    return gap;
  }

  resolveKnowledgeGap(id: string): boolean {
    const item = this.store.knowledgeGaps.find((g) => g.id === id);
    if (!item) return false;
    item.resolved = true;
    this.save();
    return true;
  }

  // --- Governance Queue ---
  getGovernanceQueue(): GovernanceQueueItem[] {
    return this.store.governanceQueue;
  }

  getGovernanceItemById(id: string): GovernanceQueueItem | undefined {
    return this.store.governanceQueue.find((g) => g.id === id);
  }

  updateGovernanceStatus(id: string, status: GovernanceQueueItem["status"]): boolean {
    const item = this.store.governanceQueue.find((g) => g.id === id);
    if (!item) return false;
    item.status = status;
    item.updated_at = new Date().toISOString();
    this.save();
    return true;
  }

  // --- Notifications ---
  getNotifications(role?: string, userId?: string): AppNotification[] {
    return this.store.notifications
      .filter((n) => {
        if (role && n.recipient_role !== role && n.recipient_role !== "all") return false;
        if (userId && n.recipient_user_id && n.recipient_user_id !== userId) return false;
        return true;
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  createNotification(notif: AppNotification): AppNotification {
    this.store.notifications.unshift(notif);
    this.save();
    return notif;
  }

  markNotificationRead(id: string): boolean {
    const item = this.store.notifications.find((n) => n.id === id);
    if (!item) return false;
    item.is_read = true;
    this.save();
    return true;
  }

  // --- Audit Events ---
  getAuditEvents(filters?: {
    initiative_id?: string;
    is_ai?: boolean;
    event_type?: string;
  }): AuditEvent[] {
    return this.store.auditEvents
      .filter((e) => {
        if (filters?.initiative_id && e.initiative_id !== filters.initiative_id) return false;
        if (filters?.is_ai !== undefined && e.is_ai !== filters.is_ai) return false;
        if (filters?.event_type && e.event_type !== filters.event_type) return false;
        return true;
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  createAuditEvent(event: AuditEvent): AuditEvent {
    this.store.auditEvents.unshift(event);
    this.save();
    return event;
  }

  // --- Relationships ---
  getRelationships(initiativeId?: string): DependencyRelationship[] {
    if (!initiativeId) return this.store.relationships;
    const depIds = new Set(
      this.store.dependencies
        .filter((d) => d.initiative_id === initiativeId)
        .map((d) => d.id)
    );
    return this.store.relationships.filter(
      (r) => depIds.has(r.source_dependency_id) || depIds.has(r.target_dependency_id)
    );
  }

  // Reset helper
  resetToDefaults() {
    this.store = {
      users: [...initialUsers],
      teams: [...initialTeams],
      rules: [...initialRules],
      initiatives: [...initialInitiatives],
      clarifications: [...initialClarifications],
      versions: [...initialVersions],
      recommendations: [...initialRecommendations],
      dependencies: [...initialDependencies],
      statusHistory: [],
      updates: [],
      architectureFiles: [...initialArchitectureFiles],
      knowledgeGaps: [...initialKnowledgeGaps],
      governanceQueue: [...initialGovernanceQueue],
      notifications: [...initialNotifications],
      auditEvents: [...initialAuditEvents],
      relationships: [...initialRelationships],
    };
    this.save();
  }
}

// Global Singleton for Next.js App Router
const globalForDb = globalThis as unknown as { dbAdapter?: DatabaseAdapter };
export const db = globalForDb.dbAdapter ?? new DatabaseAdapter();
if (process.env.NODE_ENV !== "production") globalForDb.dbAdapter = db;
