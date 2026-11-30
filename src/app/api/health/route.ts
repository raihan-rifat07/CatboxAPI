import { NextResponse } from "next/server";
export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ ok: true, service: "catbox-api", provider: "https://catbox.moe", timestamp: new Date().toISOString() });
}
