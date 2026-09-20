import { NextResponse } from "next/server";
import { governanceService } from "@/lib/services/governance-service";

export async function GET() {
  const queue = governanceService.getGovernanceQueue();
  const rules = governanceService.getRules();
  return NextResponse.json({ queue, rules });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, queueId, status, ruleId, newRuleStatus, actorName } = body;

    if (action === "update_queue_status" && queueId && status) {
      const ok = governanceService.updateGovernanceStatus(queueId, status, actorName);
      return NextResponse.json({ success: ok });
    }

    if (action === "update_rule_status" && ruleId && newRuleStatus) {
      const updatedRule = governanceService.updateRuleStatus(ruleId, newRuleStatus, actorName);
      return NextResponse.json({ success: true, rule: updatedRule });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
