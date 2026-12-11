import { NextRequest, NextResponse } from "next/server";
import { shortLinkStats, shortUrlFor } from "@/src/lib/shortener";
import { methodNotAllowed } from "@/src/lib/api-response";

export const runtime = "nodejs";

//   GET /api/shorten/:code
//   -> { ok, code, shortUrl, url, clicks, createdAt, lastClickedAt }
export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const stats = shortLinkStats(code);
  if (!stats) return NextResponse.json({ ok: false, error: "Short link not found." }, { status: 404 });
  const baseUrl = process.env.PUBLIC_BASE_URL || req.nextUrl.origin;
  return NextResponse.json({ ok: true, ...stats, shortUrl: shortUrlFor(baseUrl, stats.code) });
}

export const POST = () => methodNotAllowed("GET");
export const PUT = POST;
export const PATCH = POST;
export const DELETE = POST;
