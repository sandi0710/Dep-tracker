import { NextResponse } from "next/server";
import { initiativeService } from "@/lib/services/initiative-service";
import { CreateInitiativeSchema } from "@/lib/types";

export async function GET() {
  const initiatives = initiativeService.getInitiatives();
  return NextResponse.json(initiatives);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreateInitiativeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid initiative data", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const created = initiativeService.createInitiative(parsed.data);
    return NextResponse.json(created, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to create initiative" }, { status: 500 });
  }
}
