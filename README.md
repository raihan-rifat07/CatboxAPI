# Catbox — guest file uploader

A clean, minimal guest uploader for **https://catbox.moe**, with the SfileX
design (same layout, fonts and upload card as the SfileUploaderAPI suite —
hero, floating glass nav, upload card, feature grid).

- Guest upload, no account, no API key.
- Guest cap: **200 MB** per file. Files stay unless inactive / abuse-reported.
- Any file type.
- One API route: `POST /api/upload` (multipart `file`, `expireSeconds?` for
  tmpfiles) → `{ ok, shareUrl, directUrl?, deleteUrl?, note? }`.
- `GET /api/health` for deploy smoke checks.

## Provider protocol

Catbox's documented user API (no key needed for guest uploads):

- `POST https://catbox.moe/user/api.php`, form fields: `reqtype=fileupload`, `fileToUpload=<file>`, optional `userHash`.
- Success: HTTP 200 + plain-text URL `https://files.catbox.moe/<id>.<ext>` — a direct file, not a file page. Errors come back as plain-text error strings.
- Guest limit: 200 MB per file, any extension.

**Verified 2026-11-30 in a real browser:** the 68 B test PNG uploaded through the web form returned `https://files.catbox.moe/b93hul.png`, opened as a direct 1×1 image. Note: catbox.moe + files.catbox.moe both time out from the VM used to build this, so the `/api/upload` route is implemented from the documented API and not yet verified from a server — it should work on Render / normal egress.

## Verification

VERIFIED via real-browser web upload (2026-11-30); the server API route follows the documented API and is untested from this VM.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm run start
```

## Deploy (Render)

Blueprint included (`render.yaml`, Docker). No env vars are required — the
provider URL has a sane default; see `.env.example` to override it.

## Stack

Next.js 15 / React 19 / TypeScript, no database, no storage — files go
straight to the provider.
