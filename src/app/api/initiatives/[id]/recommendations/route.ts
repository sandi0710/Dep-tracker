import { NextResponse } from "next/server";
import { dependencyService } from "@/lib/services/dependency-service";
import { db } from "@/lib/db/db-adapter";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const recommendations = dependencyService.getRecommendations(params.id);
  return NextResponse.json(recommendations);
}

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { action, recommendationId, reason, confirmIds, rejectIds, rejectionReasons, actorName, actorRole } = body;

    if (action === "confirm_single" && recommendationId) {
      const createdDep = dependencyService.confirmRecommendation(recommendationId, undefined, actorName, actorRole);
      db.updateInitiative(params.id, { status: "In Tracking" });
      return NextResponse.json({ success: true, dependency: createdDep });
    }

    if (action === "reject_single" && recommendationId) {
      const rejected = dependencyService.rejectRecommendation(recommendationId, reason || "PM rejected recommendation", actorName, actorRole);
      return NextResponse.json({ success: true, recommendation: rejected });
    }

    if (action === "bulk_decisions") {
      const result = dependencyService.applyBulkDecisions({
        initiativeId: params.id,
        confirmIds: confirmIds || [],
        rejectIds: rejectIds || [],
        rejectionReasons: rejectionReasons || {},
        actorName,
        actorRole,
      });

      if ((confirmIds || []).length > 0) {
        db.updateInitiative(params.id, { status: "In Tracking" });
      }

      return NextResponse.json({
        success: true,
        ...result,
        recommendations: db.getRecommendations(params.id),
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    console.error("Recommendations decision error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
