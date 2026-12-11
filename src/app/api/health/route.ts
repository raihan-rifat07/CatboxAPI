import { NextResponse } from "next/server";
import { withStats } from "@/src/lib/stats-logger";
import { methodNotAllowed } from "@/src/lib/api-response";
export const runtime = "nodejs";

export const GET = withStats("catbox", "/api/health", async () => {
  return NextResponse.json({ ok: true, service: "catbox-api", provider: "https://catbox.moe", timestamp: new Date().toISOString() });
});

export const POST = () => methodNotAllowed("GET");
export const PUT = POST;
export const PATCH = POST;
export const DELETE = POST;
