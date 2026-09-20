import { NextResponse } from "next/server";
import { auditService } from "@/lib/services/audit-service";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const initiativeId = searchParams.get("initiative_id") || undefined;
  const isAi = searchParams.get("is_ai") === "true" ? true : searchParams.get("is_ai") === "false" ? false : undefined;
  const actorName = searchParams.get("actor_name") || undefined;
  const eventType = searchParams.get("event_type") || undefined;

  const events = auditService.getAuditEvents({
    initiativeId,
    isAi,
    actorName,
    eventType,
  });

  return NextResponse.json(events);
}
