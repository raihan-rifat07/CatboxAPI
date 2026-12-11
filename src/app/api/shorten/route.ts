import { NextRequest, NextResponse } from "next/server";
import { createShortLink, shortUrlFor } from "@/src/lib/shortener";
import { methodNotAllowed } from "@/src/lib/api-response";

export const runtime = "nodejs";

// TinyURL-style shortening:
//   POST /api/shorten  { url, alias? }
//   -> { ok, code, shortUrl, url, clicks, createdAt }
export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ ok: false, error: "A JSON object with a url field is required." }, { status: 400 });
    }
    const { url, alias } = body as { url?: unknown; alias?: unknown };
    const link = createShortLink(url, alias);
    const baseUrl = process.env.PUBLIC_BASE_URL || req.nextUrl.origin;
    return NextResponse.json(
      { ok: true, code: link.code, shortUrl: shortUrlFor(baseUrl, link.code), url: link.url, clicks: link.clicks, createdAt: link.createdAt },
      { status: link.created ? 201 : 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Shorten failed";
    const status = message.includes("already taken") ? 409 : 422;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}

export const GET = () => methodNotAllowed("POST");
export const PUT = GET;
export const PATCH = GET;
export const DELETE = GET;
