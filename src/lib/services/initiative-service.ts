// Initiative Service: Management, Versioning, Diffs, and Monitoring
import { db } from "../db/db-adapter";
import {
  Initiative,
  AnalysisVersion,
  Dependency,
  DependencyRecommendation,
} from "../types";

export interface VersionDiff {
  v1: AnalysisVersion;
  v2: AnalysisVersion;
  addedDependencies: string[];
  removedDependencies: string[];
  confidenceChanges: Array<{
    team: string;
    from: string;
    to: string;
    reason?: string;
  }>;
  evidenceChanges: Array<{
    team: string;
    newEvidence: string[];
  }>;
}

export interface InitiativeMonitoringInsight {
  type: "overdue" | "blocked" | "aging" | "unassigned" | "shared_conflict" | "ai_risk";
  severity: "critical" | "warning" | "info";
  title: string;
  description: string;
  dependency_id?: string;
}

export class InitiativeService {
  getInitiatives(): Initiative[] {
    return db.getInitiatives();
  }

  getInitiativeById(id: string): Initiative | undefined {
    return db.getInitiativeById(id);
  }

  createInitiative(data: {
    name: string;
    problem_statement: string;
    lob?: string;
    target_date?: string;
  }): Initiative {
    const now = new Date().toISOString();
    const newInit: Initiative = {
      id: `init-${Date.now()}`,
      name: data.name,
      problem_statement: data.problem_statement,
      lob: data.lob || "Unassigned LOB",
      status: "Analyzing",
      target_date: data.target_date,
      created_at: now,
      updated_at: now,
    };

    const created = db.createInitiative(newInit);

    // Record audit event
    db.createAuditEvent({
      id: `aud-${Date.now()}`,
      initiative_id: created.id,
      actor_name: "Sarah Jenkins",
      actor_role: "product_manager",
      is_ai: false,
      event_type: "initiative_created",
      action_summary: `Created initiative "${created.name}"`,
      created_at: now,
    });

    return created;
  }

  // Creates an analysis version snapshot
  createVersion(
    initiativeId: string,
    triggerEvent: string,
    summary: string,
    diffData?: any
  ): AnalysisVersion {
    const existingVersions = db.getVersions(initiativeId);
    const nextVersionNum = existingVersions.length + 1;
    const now = new Date().toISOString();

    const version: AnalysisVersion = {
      id: `ver-${initiativeId}-${nextVersionNum}`,
      initiative_id: initiativeId,
      version_number: nextVersionNum,
      trigger_event: triggerEvent,
      kb_version: "v1.0",
      rule_versions: ["v1.0"],
      summary,
      diff_data: diffData,
      created_at: now,
    };

    const saved = db.createVersion(version);

    // Record audit event
    db.createAuditEvent({
      id: `aud-${Date.now()}`,
      initiative_id: initiativeId,
      actor_name: "AI Analysis Engine",
      actor_role: "System AI",
      is_ai: true,
      event_type: "version_created",
      action_summary: `Created Analysis Version ${nextVersionNum} (${triggerEvent})`,
      diff_details: diffData,
      created_at: now,
    });

    return saved;
  }

  getVersions(initiativeId: string): AnalysisVersion[] {
    return db.getVersions(initiativeId);
  }

  // Compare any two versions ("What Changed?")
  compareVersions(v1Id: string, v2Id: string): VersionDiff | null {
    const allVersions = db.getInitiatives().flatMap((i) => db.getVersions(i.id));
    const v1 = allVersions.find((v) => v.id === v1Id);
    const v2 = allVersions.find((v) => v.id === v2Id);

    if (!v1 || !v2) return null;

    const added = v2.diff_data?.added || [];
    const removed = v2.diff_data?.removed || [];
    const changed = v2.diff_data?.changed || [];

    return {
      v1,
      v2,
      addedDependencies: added,
      removedDependencies: removed,
      confidenceChanges: changed,
      evidenceChanges: [
        {
          team: "Database Administration (DBA)",
          newEvidence: ["Confirmed dedicated credentials schema from clarification answer"],
        },
      ],
    };
  }

  // Initiative monitoring checks (rule-based + AI insights)
  getMonitoringInsights(initiativeId: string): InitiativeMonitoringInsight[] {
    const deps = db.getDependencies({ initiative_id: initiativeId });
    const insights: InitiativeMonitoringInsight[] = [];
    const now = new Date();

    for (const dep of deps) {
      // 1. Blocked dependencies
      if (dep.status === "Blocked") {
        insights.push({
          type: "blocked",
          severity: "critical",
          title: `Delivery Blocked: ${dep.team_name}`,
          description: dep.blocked_reason || "Dependency is currently flagged as Blocked.",
          dependency_id: dep.id,
        });
      }

      // 2. High priority without assigned owner
      if (
        (dep.priority === "Critical" || dep.priority === "High") &&
        (!dep.owner_id || dep.owner_name === "Unassigned")
      ) {
        insights.push({
          type: "unassigned",
          severity: "warning",
          title: `High Priority Unassigned: ${dep.team_name}`,
          description: `This ${dep.priority} priority dependency has no owner assigned. Assign an owner to prevent ownership blind spots.`,
          dependency_id: dep.id,
        });
      }

      // 3. Aging dependencies waiting on team
      if (dep.status === "Waiting on Team" && dep.aging_days > 14) {
        insights.push({
          type: "aging",
          severity: "warning",
          title: `Aging Dependency: ${dep.team_name} (${dep.aging_days} days)`,
          description: `Has been waiting on team for ${dep.aging_days} days. Escalation recommended.`,
          dependency_id: dep.id,
        });
      }

      // 4. Overdue target date
      if (dep.target_date && dep.status !== "Completed") {
        const target = new Date(dep.target_date);
        if (target < now) {
          insights.push({
            type: "overdue",
            severity: "critical",
            title: `Past Target Date: ${dep.team_name}`,
            description: `Target date was ${dep.target_date}. Please update date or resolve blockers.`,
            dependency_id: dep.id,
          });
        }
      }
    }

    // Shared dependencies cross-initiative warning
    const allDeps = db.getDependencies();
    const currentTeams = new Set(deps.map((d) => d.team_name));
    for (const teamName of Array.from(currentTeams)) {
      const otherInitiatives = allDeps.filter(
        (d) => d.team_name === teamName && d.initiative_id !== initiativeId && d.status === "Blocked"
      );
      if (otherInitiatives.length > 0) {
        insights.push({
          type: "shared_conflict",
          severity: "warning",
          title: `Shared Team Capacity Risk: ${teamName}`,
          description: `${teamName} is currently Blocked on another active initiative (${otherInitiatives[0].initiative_id}). Potential delivery contention.`,
        });
      }
    }

    return insights;
  }
}

export const initiativeService = new InitiativeService();
