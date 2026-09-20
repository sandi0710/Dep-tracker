import { NextResponse } from "next/server";
import { governanceService } from "@/lib/services/governance-service";
import { db } from "@/lib/db/db-adapter";

export async function GET() {
  const teams = governanceService.getTeams();
  const rules = governanceService.getRules();
  const knowledgeGaps = governanceService.getKnowledgeGaps();

  return NextResponse.json({
    teams,
    rules,
    knowledgeGaps,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, team, gapId, actorName } = body;

    if (action === "save_team" && team) {
      const saved = governanceService.saveTeam(team, actorName);
      return NextResponse.json({ success: true, team: saved });
    }

    if (action === "convert_gap" && gapId && team) {
      const saved = governanceService.convertGapToTeam(gapId, team, actorName);
      return NextResponse.json({ success: true, team: saved });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { teamId, actorName } = await req.json();
    if (!teamId) {
      return NextResponse.json({ error: "teamId is required" }, { status: 400 });
    }
    const updated = governanceService.toggleTeamActive(teamId, actorName);
    return NextResponse.json({ success: true, team: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
