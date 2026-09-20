// Governance Service: Knowledge Base, Rules Lifecycle, Knowledge Gaps, and Emerging Patterns
import { db } from "../db/db-adapter";
import {
  EnterpriseTeam,
  EnterpriseRule,
  KnowledgeGap,
  GovernanceQueueItem,
  RuleStatus,
} from "../types";

export class GovernanceService {
  // --- Enterprise Teams (Knowledge Base) ---
  getTeams(): EnterpriseTeam[] {
    return db.getTeams();
  }

  getTeamById(id: string): EnterpriseTeam | undefined {
    return db.getTeamById(id);
  }

  saveTeam(
    teamData: Omit<EnterpriseTeam, "created_at" | "updated_at">,
    actorName = "Marcus Vance"
  ): EnterpriseTeam {
    const existing = db.getTeamById(teamData.id);
    const now = new Date().toISOString();

    const team: EnterpriseTeam = {
      ...teamData,
      created_at: existing ? existing.created_at : now,
      updated_at: now,
    };

    const saved = db.saveTeam(team);

    db.createAuditEvent({
      id: `aud-${Date.now()}`,
      actor_name: actorName,
      actor_role: "admin",
      is_ai: false,
      event_type: existing ? "team_updated" : "team_created",
      action_summary: `${existing ? "Updated" : "Created"} Enterprise Team "${team.name}"`,
      diff_details: { team: team.name, category: team.category },
      created_at: now,
    });

    return saved;
  }

  toggleTeamActive(id: string, actorName = "Marcus Vance"): EnterpriseTeam | undefined {
    const team = db.getTeamById(id);
    if (!team) return undefined;
    team.is_active = !team.is_active;
    team.updated_at = new Date().toISOString();
    const saved = db.saveTeam(team);

    db.createAuditEvent({
      id: `aud-${Date.now()}`,
      actor_name: actorName,
      actor_role: "admin",
      is_ai: false,
      event_type: "team_status_toggled",
      action_summary: `${team.is_active ? "Activated" : "Deactivated"} team "${team.name}"`,
      created_at: new Date().toISOString(),
    });

    return saved;
  }

  // --- Governed Enterprise Rules Lifecycle ---
  getRules(): EnterpriseRule[] {
    return db.getRules();
  }

  getRuleById(id: string): EnterpriseRule | undefined {
    return db.getRuleById(id);
  }

  updateRuleStatus(
    ruleId: string,
    newStatus: RuleStatus,
    actorName = "Marcus Vance"
  ): EnterpriseRule {
    const rule = db.getRuleById(ruleId);
    if (!rule) throw new Error(`Rule ${ruleId} not found`);

    const oldStatus = rule.status;
    rule.status = newStatus;
    rule.updated_at = new Date().toISOString();

    // If publishing, bump version and notify impacted initiatives queue
    if (newStatus === "Published" && oldStatus !== "Published") {
      const parts = rule.version.replace("v", "").split(".");
      const major = parseInt(parts[0] || "1", 10);
      const minor = parseInt(parts[1] || "0", 10) + 1;
      rule.version = `v${major}.${minor}`;
      rule.effective_date = new Date().toISOString().split("T")[0];

      // Identify affected initiatives
      const affected = db.getInitiatives().filter((i) => i.status !== "Completed" && i.status !== "Archived");
      for (const init of affected) {
        db.createNotification({
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          recipient_role: "product_manager",
          initiative_id: init.id,
          title: "Enterprise Rule Updated",
          message: `Governed rule "${rule.title}" has been published (${rule.version}). Review recommended to see if this affects "${init.name}".`,
          type: "kb_impact",
          is_read: false,
          created_at: new Date().toISOString(),
        });
      }
    }

    const saved = db.saveRule(rule);

    db.createAuditEvent({
      id: `aud-${Date.now()}`,
      actor_name: actorName,
      actor_role: "admin",
      is_ai: false,
      event_type: "rule_lifecycle_updated",
      action_summary: `Transitioned rule "${rule.title}" from ${oldStatus} to ${newStatus} (${rule.version})`,
      diff_details: { rule: rule.title, from: oldStatus, to: newStatus, version: rule.version },
      created_at: new Date().toISOString(),
    });

    return saved;
  }

  // --- Enterprise Knowledge Gaps ---
  getKnowledgeGaps(): KnowledgeGap[] {
    return db.getKnowledgeGaps();
  }

  convertGapToTeam(
    gapId: string,
    teamData: { name: string; category: string; description: string; triggers: string[] },
    actorName = "Marcus Vance"
  ): EnterpriseTeam {
    const team = this.saveTeam(
      {
        id: `team-${Date.now()}`,
        name: teamData.name,
        category: teamData.category,
        description: teamData.description,
        applicable_lobs: ["All"],
        keywords_triggers: teamData.triggers,
        is_active: true,
      },
      actorName
    );

    db.resolveKnowledgeGap(gapId);
    return team;
  }

  // --- Governance Queue (Emerging Historical Patterns) ---
  getGovernanceQueue(): GovernanceQueueItem[] {
    return db.getGovernanceQueue();
  }

  updateGovernanceStatus(
    id: string,
    status: GovernanceQueueItem["status"],
    actorName = "Marcus Vance"
  ): boolean {
    const item = db.getGovernanceItemById(id);
    if (!item) return false;

    db.updateGovernanceStatus(id, status);

    // If approved, create a Draft governed enterprise rule from the proposed pattern
    if (status === "Approved" && item.proposed_rule) {
      const newRule: EnterpriseRule = {
        id: `rule-gov-${Date.now()}`,
        title: item.proposed_rule.title,
        condition_text: item.proposed_rule.condition,
        target_teams: item.proposed_rule.target_teams,
        category: "Technology",
        status: "Draft",
        version: "v1.0",
        effective_date: new Date().toISOString().split("T")[0],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      db.saveRule(newRule);
    }

    db.createAuditEvent({
      id: `aud-${Date.now()}`,
      actor_name: actorName,
      actor_role: "admin",
      is_ai: false,
      event_type: "governance_decision",
      action_summary: `Governance decision: ${status} for pattern "${item.pattern_name}"`,
      diff_details: { pattern: item.pattern_name, decision: status },
      created_at: new Date().toISOString(),
    });

    return true;
  }
}

export const governanceService = new GovernanceService();
