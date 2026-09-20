import { NextResponse } from "next/server";
import { initiativeService } from "@/lib/services/initiative-service";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const v1 = searchParams.get("v1");
  const v2 = searchParams.get("v2");

  if (!v1 || !v2) {
    return NextResponse.json({ error: "Query parameters v1 and v2 are required" }, { status: 400 });
  }

  const diff = initiativeService.compareVersions(v1, v2);
  if (!diff) {
    return NextResponse.json({ error: "Could not compare specified versions" }, { status: 404 });
  }

  return NextResponse.json(diff);
}
