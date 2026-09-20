// AI Natural Language Update Parser for Dependency Owners
import { aiProvider } from "./ai-provider";
import { Dependency, ProposedChanges } from "../types";

export class OwnerUpdateParser {
  async parseUpdate(
    rawText: string,
    currentDep: Dependency
  ): Promise<ProposedChanges> {
    if (aiProvider.isConfigured()) {
      try {
        return await this.parseWithLLM(rawText, currentDep);
      } catch (e) {
        console.warn("LLM update parser failed, using heuristic parser:", e);
      }
    }
    return this.parseWithHeuristics(rawText, currentDep);
  }

  private async parseWithLLM(
    rawText: string,
    currentDep: Dependency
  ): Promise<ProposedChanges> {
    const systemPrompt = `You are an enterprise dependency assistant. An assigned dependency owner provided a natural-language status update for a work item.
Interpret their update into structured, proposed changes.
Current Dependency Details:
- Team: ${currentDep.team_name}
- Current Status: ${currentDep.status}
- Current Target Date: ${currentDep.target_date || "None"}
- Current Risk: ${currentDep.risk}
- Priority: ${currentDep.priority}

Extract:
- proposed status: 'Not Started' | 'In Progress' | 'Waiting on Team' | 'Blocked' | 'Completed' | 'At Risk' (or omit if unchanged)
- proposed target_date: string (YYYY-MM-DD) if date extension or delay mentioned (relative to today or current target date)
- proposed risk: 'Low' | 'Medium' | 'High' | 'Critical'
- blocker object: { is_blocked: boolean, reason?: string, blocking_team?: string, expected_resolution?: string }
- related_dependency: string (team or dependency name mentioned)
- notes: concise summary of the update
- ai_insight: helpful observation (e.g., impact on downstream milestones or whether dependency might no longer be needed)

Return valid JSON with these fields.`;

    const userPrompt = `Owner update: "${rawText}"`;

    const result = await aiProvider.generateJSON<ProposedChanges>({
      systemPrompt,
      userPrompt,
      temperature: 0.1,
    });

    return result;
  }

  private parseWithHeuristics(
    rawText: string,
    currentDep: Dependency
  ): ProposedChanges {
    const lower = rawText.toLowerCase();
    const changes: ProposedChanges = {
      notes: rawText,
    };

    // Calculate dates
    const today = new Date();

    // Check for "waiting on" or "blocked"
    if (lower.includes("blocked") || lower.includes("stopped") || lower.includes("freeze")) {
      changes.status = "Blocked";
      changes.risk = "Critical";
      changes.blocker = {
        is_blocked: true,
        reason: rawText,
        expected_resolution: new Date(today.getTime() + 14 * 86400000).toISOString().split("T")[0],
      };
      changes.ai_insight = "Critical path blocked. Milestone delivery is at risk.";
    } else if (lower.includes("waiting on") || lower.includes("delayed") || lower.includes("need another") || lower.includes("delay")) {
      changes.status = "Waiting on Team";
      changes.risk = "High";

      // Detect two weeks / 2 weeks
      let daysToAdd = 14;
      if (lower.includes("two weeks") || lower.includes("2 weeks")) {
        daysToAdd = 14;
      } else if (lower.includes("one week") || lower.includes("1 week")) {
        daysToAdd = 7;
      } else if (lower.includes("month") || lower.includes("4 weeks")) {
        daysToAdd = 30;
      }

      const baseDate = currentDep.target_date ? new Date(currentDep.target_date) : today;
      const newTarget = new Date(baseDate.getTime() + daysToAdd * 86400000);
      changes.target_date = newTarget.toISOString().split("T")[0];

      // Extract blocking team
      if (lower.includes("api team") || lower.includes("api")) {
        changes.related_dependency = "Enterprise API & Gateway";
        changes.blocker = {
          is_blocked: false,
          blocking_team: "Enterprise API & Gateway",
          reason: "Waiting on API team interface completion.",
          expected_resolution: changes.target_date,
        };
      } else if (lower.includes("dba") || lower.includes("database")) {
        changes.related_dependency = "Database Administration (DBA)";
      }

      changes.ai_insight = `Target date proposed to shift by +${daysToAdd} days. Downstream consumers will need notification upon confirmation.`;
    } else if (lower.includes("done") || lower.includes("complete") || lower.includes("finished") || lower.includes("shipped")) {
      changes.status = "Completed";
      changes.risk = "Low";
      changes.ai_insight = "Dependency marked complete. Upstream block on dependent teams can now be lifted.";
    } else if (lower.includes("started") || lower.includes("in progress") || lower.includes("working on")) {
      changes.status = "In Progress";
    }

    return changes;
  }
}

export const ownerUpdateParser = new OwnerUpdateParser();
