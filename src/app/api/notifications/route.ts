import { NextResponse } from "next/server";
import { db } from "@/lib/db/db-adapter";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role") || undefined;
  const userId = searchParams.get("user_id") || undefined;

  const notifications = db.getNotifications(role, userId);
  return NextResponse.json(notifications);
}

export async function PATCH(req: Request) {
  try {
    const { notificationId } = await req.json();
    if (!notificationId) {
      return NextResponse.json({ error: "notificationId is required" }, { status: 400 });
    }
    const ok = db.markNotificationRead(notificationId);
    return NextResponse.json({ success: ok });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
