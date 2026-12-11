import { NextRequest, NextResponse } from "next/server";
import { createShortLink, shortUrlFor } from "@/src/lib/shortener";

export const runtime = "nodejs";

// TinyURL-style shortening:
//   POST /api/shorten  { url, alias? }
//   -> { ok, code, shortUrl, url, clicks, createdAt }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const link = createShortLink(body?.url, body?.alias);
    const baseUrl = process.env.PUBLIC_BASE_URL || req.nextUrl.origin;
    return NextResponse.json(
      { ok: true, code: link.code, shortUrl: shortUrlFor(baseUrl, link.code), url: link.url, clicks: link.clicks, createdAt: link.createdAt },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Shorten failed";
    const status = message.includes("already taken") ? 409 : 422;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
