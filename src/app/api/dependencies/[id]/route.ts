import { NextResponse } from "next/server";
import { dependencyService } from "@/lib/services/dependency-service";
import { db } from "@/lib/db/db-adapter";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const dep = dependencyService.getDependencyById(params.id);
  if (!dep) {
    return NextResponse.json({ error: "Dependency not found" }, { status: 404 });
  }

  const statusHistory = db.getStatusHistory(params.id);
  const updates = db.getDependencyUpdates(params.id);

  return NextResponse.json({
    dependency: dep,
    statusHistory,
    updates,
  });
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { updates, actorName, actorRole } = body;

    const updated = dependencyService.updateDependency(
      params.id,
      updates || body,
      actorName || "Sarah Jenkins",
      actorRole || "product_manager"
    );

    if (!updated) {
      return NextResponse.json({ error: "Dependency not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
