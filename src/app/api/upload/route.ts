import { NextRequest, NextResponse } from "next/server";
import { withStats } from "@/src/lib/stats-logger";
import { catboxUpload, CATBOX_MAX_BYTES } from "@/src/lib/catbox-client";
export const runtime = "nodejs";

// Guest upload for Catbox — one multipart POST:
//   POST /api/upload  (form: file, expireSeconds? for tmpfiles)
//   -> { ok, shareUrl, directUrl?, deleteUrl?, pageUrl?, note? }
export const POST = withStats("catbox", "/api/upload", async (req: NextRequest) => {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof Blob) || file.size === 0) {
      return NextResponse.json({ ok: false, error: "file is required" }, { status: 400 });
    }
    const filename = (file as File).name || "upload";
    if (file.size > CATBOX_MAX_BYTES) return NextResponse.json({ ok: false, error: "Catbox guest limit is 200 MB per file." }, { status: 413 });
    const result = await catboxUpload({ file, filename });
    return NextResponse.json({ ok: true, shareUrl: result.url, directUrl: result.url, note: "Uploaded to Catbox — direct link." });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "Upload failed" }, { status: 502 });
  }
});
