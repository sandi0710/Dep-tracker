// Global Enterprise Search Service with Structured Multi-Faceted Filters
import { db } from "../db/db-adapter";
import { Initiative, Dependency, EnterpriseTeam, EnterpriseRule, GovernanceQueueItem } from "../types";

export interface SearchQueryFilters {
  query?: string;
  // Core
  lob?: string;
  category?: string;
  status?: string;
  risk?: string;
  priority?: string;
  team_name?: string;
  // Intelligence
  confidence?: string;
  classification?: string;
  source?: string;
  // Operational
  owner_name?: string;
  is_blocked?: boolean;
  is_at_risk?: boolean;
}

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  type: "initiative" | "dependency" | "team" | "rule" | "governance_pattern";
  badge?: string;
  badgeVariant?: "default" | "success" | "warning" | "danger" | "info";
  href: string;
  snippet?: string;
}

export class SearchService {
  search(filters: SearchQueryFilters): {
    results: SearchResultItem[];
    total: number;
    facets: {
      lobs: string[];
      statuses: string[];
      risks: string[];
      teams: string[];
      confidences: string[];
    };
  } {
    const q = (filters.query || "").trim().toLowerCase();
    const results: SearchResultItem[] = [];

    // 1. Search Initiatives
    const initiatives = db.getInitiatives();
    for (const init of initiatives) {
      if (filters.lob && init.lob !== filters.lob) continue;
      if (filters.status && init.status !== filters.status) continue;

      const matchesQuery =
        !q ||
        init.name.toLowerCase().includes(q) ||
        init.problem_statement.toLowerCase().includes(q) ||
        (init.lob && init.lob.toLowerCase().includes(q));

      if (matchesQuery) {
        results.push({
          id: init.id,
          title: init.name,
          subtitle: `${init.lob || "Unassigned LOB"} • Status: ${init.status}`,
          type: "initiative",
          badge: init.status,
          badgeVariant: init.status === "In Tracking" ? "success" : "info",
          href: `/initiatives/${init.id}/dashboard`,
          snippet: init.problem_statement.slice(0, 140) + "...",
        });
      }
    }

    // 2. Search Confirmed Dependencies
    const dependencies = db.getDependencies();
    for (const dep of dependencies) {
      if (filters.status && dep.status !== filters.status) continue;
      if (filters.risk && dep.risk !== filters.risk) continue;
      if (filters.priority && dep.priority !== filters.priority) continue;
      if (filters.team_name && dep.team_name !== filters.team_name) continue;
      if (filters.confidence && dep.confidence !== filters.confidence) continue;
      if (filters.owner_name && dep.owner_name !== filters.owner_name) continue;
      if (filters.is_blocked && dep.status !== "Blocked") continue;
      if (filters.is_at_risk && dep.risk !== "High" && dep.risk !== "Critical") continue;

      const matchesQuery =
        !q ||
        dep.team_name.toLowerCase().includes(q) ||
        dep.dependency_type.toLowerCase().includes(q) ||
        (dep.notes && dep.notes.toLowerCase().includes(q)) ||
        dep.owner_name.toLowerCase().includes(q);

      if (matchesQuery) {
        results.push({
          id: dep.id,
          title: `${dep.team_name}: ${dep.dependency_type}`,
          subtitle: `Owner: ${dep.owner_name} • Risk: ${dep.risk} • Priority: ${dep.priority}`,
          type: "dependency",
          badge: dep.status,
          badgeVariant:
            dep.status === "Blocked"
              ? "danger"
              : dep.status === "Completed"
              ? "success"
              : dep.risk === "High" || dep.risk === "Critical"
              ? "warning"
              : "default",
          href: `/initiatives/${dep.initiative_id}/dependencies/${dep.id}`,
          snippet: dep.notes || dep.evidence?.join("; ") || "",
        });
      }
    }

    // 3. Search Enterprise Teams (Knowledge Base)
    const teams = db.getTeams();
    for (const team of teams) {
      if (filters.team_name && team.name !== filters.team_name) continue;

      const matchesQuery =
        !q ||
        team.name.toLowerCase().includes(q) ||
        team.description.toLowerCase().includes(q) ||
        team.keywords_triggers.some((t) => t.toLowerCase().includes(q));

      if (matchesQuery) {
        results.push({
          id: team.id,
          title: team.name,
          subtitle: `Category: ${team.category} • ${team.is_active ? "Active" : "Inactive"}`,
          type: "team",
          badge: team.category,
          badgeVariant: "info",
          href: `/admin/knowledge-base`,
          snippet: team.description,
        });
      }
    }

    // 4. Search Governed Enterprise Rules
    const rules = db.getRules();
    for (const rule of rules) {
      const matchesQuery =
        !q ||
        rule.title.toLowerCase().includes(q) ||
        rule.condition_text.toLowerCase().includes(q) ||
        rule.target_teams.some((t) => t.toLowerCase().includes(q));

      if (matchesQuery) {
        results.push({
          id: rule.id,
          title: rule.title,
          subtitle: `Rule (${rule.version}) • Target: ${rule.target_teams.join(", ")}`,
          type: "rule",
          badge: rule.status,
          badgeVariant: rule.status === "Published" ? "success" : "default",
          href: `/admin/governance/rules/${rule.id}`,
          snippet: rule.condition_text,
        });
      }
    }

    // 5. Search Governance Patterns
    const patterns = db.getGovernanceQueue();
    for (const pat of patterns) {
      const matchesQuery =
        !q ||
        pat.pattern_name.toLowerCase().includes(q) ||
        pat.description.toLowerCase().includes(q);

      if (matchesQuery) {
        results.push({
          id: pat.id,
          title: pat.pattern_name,
          subtitle: `Emerging Pattern (${pat.frequency} occurrences) • Status: ${pat.status}`,
          type: "governance_pattern",
          badge: pat.status,
          badgeVariant: "warning",
          href: `/admin/governance`,
          snippet: pat.description,
        });
      }
    }

    // Extract dynamic facets for filtering
    const allLobs = Array.from(
      new Set(initiatives.map((i) => i.lob).filter(Boolean) as string[])
    );
    const allStatuses = ["Not Started", "In Progress", "Waiting on Team", "Blocked", "Completed", "At Risk"];
    const allRisks = ["Low", "Medium", "High", "Critical"];
    const allTeamNames = Array.from(new Set(teams.map((t) => t.name)));
    const allConfidences = ["High", "Medium", "Potential"];

    return {
      results,
      total: results.length,
      facets: {
        lobs: allLobs,
        statuses: allStatuses,
        risks: allRisks,
        teams: allTeamNames,
        confidences: allConfidences,
      },
    };
  }
}

export const searchService = new SearchService();
