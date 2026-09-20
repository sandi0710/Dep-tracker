import { NextResponse } from "next/server";
import { initiativeService } from "@/lib/services/initiative-service";
import { analysisEngine } from "@/lib/ai/analysis-engine";
import { db } from "@/lib/db/db-adapter";

export async function POST(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const initiative = initiativeService.getInitiativeById(params.id);
    if (!initiative) {
      return NextResponse.json({ error: "Initiative not found" }, { status: 404 });
    }

    const teams = db.getTeams();
    const rules = db.getRules();
    const clarifications = db.getClarifications(params.id);

    const result = await analysisEngine.runAnalysis({
      initiativeId: initiative.id,
      name: initiative.name,
      problemStatement: initiative.problem_statement,
      clarificationAnswers: clarifications.map((c) => ({
        question: c.question,
        answer: c.answer || "",
        resolved: c.resolved,
      })),
      teams,
      rules,
    });

    // Update initiative metadata with domain insights
    db.updateInitiative(initiative.id, {
      lob: result.domain.lob || initiative.lob,
      capability: result.domain.capability || initiative.capability,
      initiative_type: result.domain.initiative_type || initiative.initiative_type,
      customer_internal_impact: result.domain.customer_internal_impact || initiative.customer_internal_impact,
      status: "Needs Validation",
    });

    // Save recommendations and questions
    db.saveRecommendations(result.recommendations);
    db.saveClarifications(result.clarificationQuestions);

    // Save any knowledge gaps identified
    for (const gap of result.knowledgeGaps) {
      db.saveKnowledgeGap(gap);
    }

    // Create analysis version
    const version = initiativeService.createVersion(
      initiative.id,
      "AI Analysis Execution",
      `Identified ${result.recommendations.length} potential dependencies across ${result.domain.lob || "enterprise"}.`,
      {
        added: result.recommendations.map((r) => r.team_name),
        removed: [],
        changed: [],
      }
    );

    return NextResponse.json({
      success: true,
      domain: result.domain,
      recommendations: result.recommendations,
      clarificationQuestions: result.clarificationQuestions,
      knowledgeGaps: result.knowledgeGaps,
      version,
      isFallback: result.isFallback,
      engineMessage: result.engineMessage,
    });
  } catch (err: any) {
    console.error("Analysis route error:", err);
    return NextResponse.json({ error: err.message || "Failed to analyze initiative" }, { status: 500 });
  }
}
