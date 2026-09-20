import { NextResponse } from "next/server";
import { db } from "@/lib/db/db-adapter";
import { initiativeService } from "@/lib/services/initiative-service";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const questions = db.getClarifications(params.id);
  return NextResponse.json(questions);
}

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { questionId, answer } = await req.json();
    if (!questionId || answer === undefined) {
      return NextResponse.json({ error: "Missing questionId or answer" }, { status: 400 });
    }

    const updatedQ = db.answerClarification(questionId, answer);
    if (!updatedQ) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    // Dynamic Reassessment: update recommendation confidence if affected
    const recs = db.getRecommendations(params.id);
    const answerLower = answer.toLowerCase();
    const changes: Array<{ team: string; from: string; to: string; reason?: string }> = [];

    if (answerLower.includes("new dedicated") || answerLower.includes("database")) {
      const dba = recs.find((r) => r.category === "Data" || r.team_name.includes("Database"));
      if (dba && dba.confidence !== "High") {
        changes.push({ team: dba.team_name, from: dba.confidence, to: "High", reason: "Clarification confirmed dedicated database" });
        dba.confidence = "High";
        dba.classification = "Known / Direct";
        dba.evidence.push(`Clarification confirmed: "${answer}"`);
        db.saveRecommendations([dba]);
      }
    } else if (answerLower.includes("not sure")) {
      // Preserve relevant potential dependency but lower confidence
      const targetRec = recs.find((r) => r.confidence === "High" && r.category === "Technology");
      if (targetRec) {
        changes.push({ team: targetRec.team_name, from: targetRec.confidence, to: "Potential", reason: "Uncertainty recorded: PM selected Not sure" });
        targetRec.confidence = "Potential";
        targetRec.classification = "Potential";
        targetRec.conditions = "Preserved pending technical architecture clarity (User selected 'Not sure').";
        db.saveRecommendations([targetRec]);
      }
    }

    // If changes occurred, create a post-clarification version
    if (changes.length > 0) {
      initiativeService.createVersion(
        params.id,
        "Post-Clarification Reassessment",
        `Updated dependency confidences based on PM answer to: "${updatedQ.question}"`,
        { added: [], removed: [], changed: changes }
      );
    }

    return NextResponse.json({
      success: true,
      question: updatedQ,
      changes,
      recommendations: db.getRecommendations(params.id),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
