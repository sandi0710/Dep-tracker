import { NextResponse } from "next/server";
import { searchService } from "@/lib/services/search-service";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const filters = {
    query: searchParams.get("q") || undefined,
    lob: searchParams.get("lob") || undefined,
    category: searchParams.get("category") || undefined,
    status: searchParams.get("status") || undefined,
    risk: searchParams.get("risk") || undefined,
    priority: searchParams.get("priority") || undefined,
    team_name: searchParams.get("team_name") || undefined,
    confidence: searchParams.get("confidence") || undefined,
    owner_name: searchParams.get("owner_name") || undefined,
    is_blocked: searchParams.get("is_blocked") === "true",
    is_at_risk: searchParams.get("is_at_risk") === "true",
  };

  const results = searchService.search(filters);
  return NextResponse.json(results);
}
