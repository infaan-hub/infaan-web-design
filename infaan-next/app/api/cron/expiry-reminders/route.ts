import { NextRequest, NextResponse } from "next/server";
import { route } from "@/lib/route";
import { requireAdmin } from "@/lib/auth";
import { runExpiryReminders } from "@/lib/notify";

// Vercel Cron (daily, see vercel.json) sends Authorization: Bearer
// $CRON_SECRET automatically when CRON_SECRET is set. An admin JWT also
// works for manual runs (401 anonymous / 403 non-admin via requireAdmin).
async function handler(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const header = req.headers.get("authorization") || "";
  if (!secret || header !== `Bearer ${secret}`) {
    await requireAdmin(req);
  }
  const summary = await runExpiryReminders();
  return NextResponse.json(summary, { status: 200 });
}

export const { GET, POST, PUT, PATCH, DELETE } = route({
  GET: handler,
  POST: handler,
});
