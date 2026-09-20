import { NextResponse } from "next/server";
import { db } from "@/lib/db/db-adapter";
import { architectureAnalyzer } from "@/lib/ai/architecture-analyzer";
import { initiativeService } from "@/lib/services/initiative-service";
import { ArchitectureFile } from "@/lib/types";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const files = db.getArchitectureFiles(params.id);
  return NextResponse.json(files);
}

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { filename, fileType, fileSize } = await req.json();
    const existingRecs = db.getRecommendations(params.id);
    const teams = db.getTeams();

    const analysis = await architectureAnalyzer.analyzeArchitecture(
      filename || "architecture_diagram.png",
      fileType || "image/png",
      existingRecs,
      teams
    );

    // Save architecture file record
    const archRecord: ArchitectureFile = {
      id: `arch-${Date.now()}`,
      initiative_id: params.id,
      filename: analysis.filename,
      file_type: analysis.fileType,
      file_size: fileSize || 185000,
      stage1_insights: analysis.stage1,
      stage2_impact: analysis.stage2,
      created_at: new Date().toISOString(),
    };
    db.saveArchitectureFile(archRecord);

    // Save updated merged recommendations
    db.saveRecommendations(analysis.proposedMergedRecommendations);

    // Create analysis version
    const version = initiativeService.createVersion(
      params.id,
      "Architecture Diagram Upload",
      `Analyzed "${analysis.filename}": Extracted ${analysis.stage1.components.length} components, ${analysis.stage1.apis.length} APIs, and updated dependency confidence.`,
      {
        added: analysis.stage2.new_dependencies.map((d) => d.team),
        removed: [],
        changed: analysis.stage2.strengthened.map((s) => ({
          team: s.team,
          from: s.from,
          to: s.to,
          reason: s.why,
        })),
      }
    );

    // Record audit event
    db.createAuditEvent({
      id: `aud-${Date.now()}`,
      initiative_id: params.id,
      actor_name: "Sarah Jenkins",
      actor_role: "product_manager",
      is_ai: false,
      event_type: "architecture_uploaded",
      action_summary: `Uploaded and analyzed architecture artifact "${analysis.filename}"`,
      diff_details: {
        stage1_components: analysis.stage1.components.length,
        new_dependencies: analysis.stage2.new_dependencies.length,
      },
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      architectureFile: archRecord,
      version,
      recommendations: analysis.proposedMergedRecommendations,
    });
  } catch (err: any) {
    console.error("Architecture analysis error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
