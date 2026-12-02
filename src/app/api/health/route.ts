import { NextResponse } from "next/server";
import { withStats } from "@/src/lib/stats-logger";
export const runtime = "nodejs";

export const GET = withStats("catbox", "/api/health", async () => {
  return NextResponse.json({ ok: true, service: "catbox-api", provider: "https://catbox.moe", timestamp: new Date().toISOString() });
});
