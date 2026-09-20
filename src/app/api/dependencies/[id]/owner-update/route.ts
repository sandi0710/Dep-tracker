import { NextResponse } from "next/server";
import { dependencyService } from "@/lib/services/dependency-service";
import { ownerUpdateParser } from "@/lib/ai/owner-update-parser";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { action, rawText, proposedChanges, actorName, actorRole } = body;

    const currentDep = dependencyService.getDependencyById(params.id);
    if (!currentDep) {
      return NextResponse.json({ error: "Dependency not found" }, { status: 404 });
    }

    if (action === "interpret") {
      if (!rawText || rawText.trim().length === 0) {
        return NextResponse.json({ error: "Update text is required" }, { status: 400 });
      }

      const proposed = await ownerUpdateParser.parseUpdate(rawText, currentDep);
      return NextResponse.json({
        success: true,
        rawText,
        proposedChanges: proposed,
      });
    }

    if (action === "confirm") {
      if (!proposedChanges) {
        return NextResponse.json({ error: "Proposed changes are required to confirm" }, { status: 400 });
      }

      const updated = dependencyService.applyOwnerProposedChanges(
        params.id,
        proposedChanges,
        rawText || "Owner status update confirmed",
        actorName || "Alex Rivera",
        actorRole || "dependency_owner"
      );

      return NextResponse.json({
        success: true,
        dependency: updated,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    console.error("Owner update error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
