import { NextRequest, NextResponse } from "next/server";
import { withStats } from "@/src/lib/stats-logger";
import { methodNotAllowed } from "@/src/lib/api-response";
import { catboxUpload, CATBOX_MAX_BYTES } from "@/src/lib/catbox-client";
import { createShortLink, shortUrlFor } from "@/src/lib/shortener";
export const runtime = "nodejs";

// Guest upload for Catbox — one multipart POST:
//   POST /api/upload  (form: file)
//   -> { ok, shareUrl, directUrl, shortUrl, note? }
export const POST = withStats("catbox", "/api/upload", async (req: NextRequest) => {
  // Reject oversize bodies before buffering the whole multipart payload.
  const declared = Number(req.headers.get("content-length") || 0);
  if (Number.isFinite(declared) && declared > CATBOX_MAX_BYTES + 1024 * 1024) {
    return NextResponse.json({ ok: false, error: "Catbox guest limit is 200 MB per file." }, { status: 413 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Expected a multipart form with a file field." },
      { status: 400 }
    );
  }

  try {
    const file = form.get("file");
    if (!(file instanceof Blob) || file.size === 0) {
      return NextResponse.json({ ok: false, error: "file is required" }, { status: 400 });
    }
    const filename = (file as File).name || "upload";
    if (file.size > CATBOX_MAX_BYTES) return NextResponse.json({ ok: false, error: "Catbox guest limit is 200 MB per file." }, { status: 413 });
    const result = await catboxUpload({ file, filename, userHash: process.env.CATBOX_USERHASH || undefined });
    // Auto-shorten: every successful upload also gets a /s/:code link.
    let shortUrl: string | null = null;
    try {
      const link = createShortLink(result.url);
      shortUrl = shortUrlFor(process.env.PUBLIC_BASE_URL || req.nextUrl.origin, link.code);
    } catch {
      shortUrl = null;
    }
    return NextResponse.json({ ok: true, shareUrl: result.url, directUrl: result.url, shortUrl, note: "Uploaded to Catbox — direct link." });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "Upload failed" }, { status: 502 });
  }
});

export const GET = () => methodNotAllowed("POST");
export const PUT = GET;
export const PATCH = GET;
export const DELETE = GET;
