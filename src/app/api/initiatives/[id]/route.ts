import { NextResponse } from "next/server";
import { initiativeService } from "@/lib/services/initiative-service";
import { db } from "@/lib/db/db-adapter";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const initiative = initiativeService.getInitiativeById(params.id);
  if (!initiative) {
    return NextResponse.json({ error: "Initiative not found" }, { status: 404 });
  }

  const dependencies = db.getDependencies({ initiative_id: params.id });
  const recommendations = db.getRecommendations(params.id);
  const clarifications = db.getClarifications(params.id);
  const versions = db.getVersions(params.id);
  const insights = initiativeService.getMonitoringInsights(params.id);

  return NextResponse.json({
    initiative,
    dependencies,
    recommendations,
    clarifications,
    versions,
    monitoringInsights: insights,
  });
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const updates = await req.json();
    const updated = db.updateInitiative(params.id, updates);
    if (!updated) {
      return NextResponse.json({ error: "Initiative not found" }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
