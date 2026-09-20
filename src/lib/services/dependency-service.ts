// Dependency Service: Recommendations, Confirmations, Tracking, and Owner Updates
import { db } from "../db/db-adapter";
import {
  Dependency,
  DependencyRecommendation,
  DependencyUpdate,
  ProposedChanges,
  RiskLevel,
  PriorityLevel,
  DependencyStatus,
} from "../types";

export interface BulkDecisionInput {
  initiativeId: string;
  confirmIds: string[];
  rejectIds: string[];
  rejectionReasons?: Record<string, string>;
  actorName?: string;
  actorRole?: string;
}

export class DependencyService {
  getRecommendations(initiativeId: string): DependencyRecommendation[] {
    return db.getRecommendations(initiativeId);
  }

  confirmRecommendation(
    recommendationId: string,
    overrides?: Partial<Dependency>,
    actorName = "Sarah Jenkins",
    actorRole = "product_manager"
  ): Dependency {
    const rec = db.getRecommendations("").find((r) => r.id === recommendationId) ||
      db.getRecommendations(overrides?.initiative_id || "").find((r) => r.id === recommendationId);

    if (!rec) {
      throw new Error(`Recommendation ${recommendationId} not found.`);
    }

    db.updateRecommendation(recommendationId, { status: "Confirmed" });

    const now = new Date().toISOString();
    const newDep: Dependency = {
      id: `dep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      initiative_id: rec.initiative_id,
      team_id: rec.team_id,
      team_name: rec.team_name,
      category: rec.category,
      dependency_type: rec.dependency_type,
      owner_id: overrides?.owner_id || null,
      owner_name: overrides?.owner_name || "Unassigned",
      status: overrides?.status || "Not Started",
      target_date: overrides?.target_date,
      required_by_date: overrides?.required_by_date,
      risk: overrides?.risk || "Medium",
      priority: overrides?.priority || (rec.confidence === "High" ? "High" : "Medium"),
      notes: overrides?.notes || rec.why,
      source: rec.source,
      confidence: rec.confidence,
      evidence: [...rec.evidence],
      aging_days: 0,
      created_at: now,
      updated_at: now,
      ...overrides,
    };

    const saved = db.createDependency(newDep);

    // Record audit event
    db.createAuditEvent({
      id: `aud-${Date.now()}`,
      initiative_id: rec.initiative_id,
      dependency_id: saved.id,
      actor_name: actorName,
      actor_role: actorRole,
      is_ai: false,
      event_type: "dependency_confirmed",
      action_summary: `Confirmed dependency for "${saved.team_name}" (${saved.dependency_type})`,
      diff_details: { confidence: rec.confidence, team: saved.team_name },
      created_at: now,
    });

    // Notify PM
    db.createNotification({
      id: `notif-${Date.now()}`,
      recipient_role: "product_manager",
      initiative_id: rec.initiative_id,
      dependency_id: saved.id,
      title: "Dependency Confirmed",
      message: `Confirmed ${saved.team_name} dependency for initiative.`,
      type: "info",
      is_read: false,
      created_at: now,
    });

    return saved;
  }

  rejectRecommendation(
    recommendationId: string,
    reason: string,
    actorName = "Sarah Jenkins",
    actorRole = "product_manager"
  ): DependencyRecommendation {
    const rec = db.getRecommendations("").find((r) => r.id === recommendationId);
    if (!rec) throw new Error(`Recommendation ${recommendationId} not found.`);

    const updated = db.updateRecommendation(recommendationId, {
      status: "Rejected",
      rejection_reason: reason,
    });

    const now = new Date().toISOString();
    db.createAuditEvent({
      id: `aud-${Date.now()}`,
      initiative_id: rec.initiative_id,
      actor_name: actorName,
      actor_role: actorRole,
      is_ai: false,
      event_type: "dependency_rejected",
      action_summary: `Rejected dependency recommendation for "${rec.team_name}"`,
      diff_details: { team: rec.team_name, reason },
      created_at: now,
    });

    return updated!;
  }

  applyBulkDecisions(input: BulkDecisionInput): {
    confirmedCount: number;
    rejectedCount: number;
  } {
    let confirmedCount = 0;
    let rejectedCount = 0;

    for (const recId of input.confirmIds) {
      try {
        this.confirmRecommendation(recId, undefined, input.actorName, input.actorRole);
        confirmedCount++;
      } catch (e) {
        console.warn(`Bulk confirm error for ${recId}`, e);
      }
    }

    for (const recId of input.rejectIds) {
      try {
        const reason = input.rejectionReasons?.[recId] || "PM bulk rejected recommendation";
        this.rejectRecommendation(recId, reason, input.actorName, input.actorRole);
        rejectedCount++;
      } catch (e) {
        console.warn(`Bulk reject error for ${recId}`, e);
      }
    }

    return { confirmedCount, rejectedCount };
  }

  createManualDependency(
    initiativeId: string,
    data: {
      team_name: string;
      category: string;
      dependency_type: string;
      why: string;
      owner_name?: string;
      target_date?: string;
      priority?: PriorityLevel;
      risk?: RiskLevel;
    },
    actorName = "Sarah Jenkins"
  ): Dependency {
    const now = new Date().toISOString();
    const newDep: Dependency = {
      id: `dep-man-${Date.now()}`,
      initiative_id: initiativeId,
      team_name: data.team_name,
      category: data.category,
      dependency_type: data.dependency_type,
      owner_name: data.owner_name || "Unassigned",
      status: "Not Started",
      target_date: data.target_date,
      risk: data.risk || "Medium",
      priority: data.priority || "Medium",
      notes: data.why,
      source: "Manual Entry (PM identified AI miss)",
      confidence: "High",
      evidence: ["PM identified dependency that AI initially missed (Historical learning captured)"],
      aging_days: 0,
      created_at: now,
      updated_at: now,
    };

    const saved = db.createDependency(newDep);

    db.createAuditEvent({
      id: `aud-${Date.now()}`,
      initiative_id: initiativeId,
      dependency_id: saved.id,
      actor_name: actorName,
      actor_role: "product_manager",
      is_ai: false,
      event_type: "manual_dependency_created",
      action_summary: `PM manually added dependency for "${saved.team_name}" (AI miss recorded)`,
      diff_details: { team: saved.team_name, reason: data.why },
      created_at: now,
    });

    return saved;
  }

  getDependencies(filters?: {
    initiative_id?: string;
    owner_id?: string;
    status?: string;
    risk?: string;
  }): Dependency[] {
    return db.getDependencies(filters);
  }

  getDependencyById(id: string): Dependency | undefined {
    return db.getDependencyById(id);
  }

  updateDependency(
    id: string,
    updates: Partial<Dependency>,
    actorName = "Sarah Jenkins",
    actorRole = "product_manager"
  ): Dependency | undefined {
    const dep = db.getDependencyById(id);
    if (!dep) return undefined;

    const previousStatus = dep.status;
    const updated = db.updateDependency(id, updates);

    // If status changed to Blocked or At Risk, emit notification
    if (updates.status && updates.status !== previousStatus) {
      if (updates.status === "Blocked") {
        db.createNotification({
          id: `notif-${Date.now()}`,
          recipient_role: "product_manager",
          initiative_id: dep.initiative_id,
          dependency_id: dep.id,
          title: `Delivery Blocker: ${dep.team_name}`,
          message: updates.blocked_reason || `Dependency ${dep.team_name} was marked Blocked.`,
          type: "blocker",
          is_read: false,
          created_at: new Date().toISOString(),
        });
      }

      db.createAuditEvent({
        id: `aud-${Date.now()}`,
        initiative_id: dep.initiative_id,
        dependency_id: dep.id,
        actor_name: actorName,
        actor_role: actorRole,
        is_ai: false,
        event_type: "status_changed",
        action_summary: `Changed status of "${dep.team_name}" from ${previousStatus} to ${updates.status}`,
        diff_details: { from: previousStatus, to: updates.status, reason: updates.notes },
        created_at: new Date().toISOString(),
      });
    }

    return updated;
  }

  applyOwnerProposedChanges(
    dependencyId: string,
    proposed: ProposedChanges,
    rawText: string,
    actorName: string,
    actorRole: string
  ): Dependency {
    const dep = db.getDependencyById(dependencyId);
    if (!dep) throw new Error(`Dependency ${dependencyId} not found`);

    const updates: Partial<Dependency> = {};
    if (proposed.status) updates.status = proposed.status;
    if (proposed.target_date) updates.target_date = proposed.target_date;
    if (proposed.risk) updates.risk = proposed.risk;
    if (proposed.notes) updates.notes = `${dep.notes ? dep.notes + "\n" : ""}[Update]: ${proposed.notes}`;
    if (proposed.blocker?.is_blocked) {
      updates.status = "Blocked";
      updates.blocked_reason = proposed.blocker.reason;
      updates.blocking_team_or_dep = proposed.blocker.blocking_team;
      updates.date_blocked = new Date().toISOString();
      updates.expected_resolution_date = proposed.blocker.expected_resolution;
    }

    // Save update record
    const updateRecord: DependencyUpdate = {
      id: `upd-${Date.now()}`,
      dependency_id: dependencyId,
      author_id: actorRole === "dependency_owner" ? "usr-own-1" : "usr-pm-1",
      author_name: actorName,
      raw_text: rawText,
      ai_proposed_changes: proposed,
      is_confirmed: true,
      confirmed_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };
    db.createDependencyUpdate(updateRecord);

    const updated = this.updateDependency(dependencyId, updates, actorName, actorRole)!;
    return updated;
  }
}

export const dependencyService = new DependencyService();
