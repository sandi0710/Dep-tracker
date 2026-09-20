import { NextResponse } from "next/server";
import { initiativeService } from "@/lib/services/initiative-service";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const versions = initiativeService.getVersions(params.id);
  return NextResponse.json(versions);
}
