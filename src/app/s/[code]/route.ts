import { NextRequest, NextResponse } from "next/server";
import { resolveShortLink } from "@/src/lib/shortener";

export const runtime = "nodejs";

//   GET /s/:code  ->  302 redirect to the long URL (click is counted)
export async function GET(_req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const entry = resolveShortLink(code);
  if (!entry) return NextResponse.json({ ok: false, error: "Short link not found." }, { status: 404 });
  return NextResponse.redirect(entry.url, 302);
}
