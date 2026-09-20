import { NextResponse } from "next/server";
import { dependencyService } from "@/lib/services/dependency-service";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const initiativeId = searchParams.get("initiative_id") || undefined;
  const ownerId = searchParams.get("owner_id") || undefined;
  const status = searchParams.get("status") || undefined;
  const risk = searchParams.get("risk") || undefined;

  const dependencies = dependencyService.getDependencies({
    initiative_id: initiativeId,
    owner_id: ownerId,
    status,
    risk,
  });

  return NextResponse.json(dependencies);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { initiative_id, team_name, category, dependency_type, why, owner_name, target_date, priority, risk, actorName } = body;

    if (!initiative_id || !team_name || !dependency_type) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const created = dependencyService.createManualDependency(
      initiative_id,
      {
        team_name,
        category: category || "Technology",
        dependency_type,
        why: why || "Manually identified by PM",
        owner_name,
        target_date,
        priority,
        risk,
      },
      actorName || "Sarah Jenkins"
    );

    return NextResponse.json(created, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
