<p align="center">
  <img src="public/icon.svg" alt="CatboxAPI" width="72">
</p>

<h1 align="center">CatboxAPI</h1>

<p align="center">
  <strong>Drop a file, get a direct link</strong>
  <br>
  Catbox file upload with a short link included.
</p>

<p align="center">
  <img src="https://img.shields.io/github/stars/raihan-rifat07/CatboxAPI?style=flat-square&label=Stars" alt="Stars">
  <img src="https://img.shields.io/github/forks/raihan-rifat07/CatboxAPI?style=flat-square&label=Forks" alt="Forks">
  <img src="https://img.shields.io/github/issues/raihan-rifat07/CatboxAPI?style=flat-square&label=Issues" alt="Issues">
  <img src="https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js" alt="Next.js">
  <img src="https://img.shields.io/badge/React-19-black?style=flat-square&logo=react" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-5.9-black?style=flat-square&logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/license-AGPL--3.0-black?style=flat-square" alt="License">
</p>

---

## How uploads work

Files go straight to [catbox.moe](https://catbox.moe) through its documented user API and stay there. Every successful upload returns a direct `files.catbox.moe` link plus a short link on this domain (`/s/<code>`) that redirects to the file. There is also a standalone URL shortener with click stats.

> [!WARNING]
> Catbox blocks anonymous uploads from datacenter IPs (Vercel, Render, and similar hosts) with HTTP 412 "Invalid uploader". On those hosts, set `CATBOX_USERHASH` (free account at [catbox.moe](https://catbox.moe), the userhash is on your account page) or uploads will fail with a clear error naming the fix. Guest uploads with no account work where Catbox accepts them.

## Features

- Drag-and-drop or click-to-pick upload, any file type
- Honest errors: a blocked upload returns the exact reason and the `CATBOX_USERHASH` fix
- Auto short link on upload, plus `POST /api/shorten` with optional custom alias
- Click counting and stats per short link
- iOS-style dark UI with floating header/tab bar and the Catbox orange accent, Lucide icons, no emoji, mobile-first
- No required environment variables

## API reference

Base URL: your deployment, for example `http://localhost:3000`.

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/upload` | Upload one file (multipart `file`) |
| `POST` | `/api/shorten` | Shorten a URL (`{ url, alias? }`) |
| `GET` | `/api/shorten/:code` | Short-link stats (clicks, created, last clicked) |
| `GET` | `/s/:code` | Redirect to the long URL |
| `GET` | `/api/health` | Liveness probe |

### `POST /api/upload`

Multipart form with a single `file` field, max 200 MB.

Success response:

```json
{
  "ok": true,
  "shareUrl": "https://files.catbox.moe/abc123.png",
  "directUrl": "https://files.catbox.moe/abc123.png",
  "shortUrl": "https://your-domain.example/s/aBc12X",
  "note": "Uploaded to Catbox — direct link."
}
```

| Status | Meaning |
|---|---|
| `400` | No file in the request, an empty file, or a non-multipart body |
| `413` | File is larger than 200 MB |
| `502` | Catbox rejected or could not be reached — the message says why, including the HTTP 412 datacenter block and its `CATBOX_USERHASH` fix |

### `POST /api/shorten`

```bash
curl -X POST http://localhost:3000/api/shorten \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://example.com/a/very/long/path","alias":"mylink"}'
# { "ok": true, "code": "mylink", "shortUrl": ".../s/mylink", "url": "...", "clicks": 0, ... }
```

The same long URL always returns the same code (`201` when created, `200` when it already existed). Aliases are 3–32 characters: letters, numbers, `-`, `_`. URLs with embedded credentials are rejected so secrets cannot leak through stats. Unknown `/api/*` paths and wrong methods return JSON errors, not HTML.

### Examples

```bash
# Upload a file
curl -X POST http://localhost:3000/api/upload -F "file=@photo.png"

# Health check
curl http://localhost:3000/api/health
```

```js
const form = new FormData();
form.set("file", file, file.name);
const res = await fetch("/api/upload", { method: "POST", body: form });
const data = await res.json();
// { ok, shareUrl, directUrl, shortUrl, note }
```

## Provider protocol

Implemented in [`src/lib/catbox-client.ts`](src/lib/catbox-client.ts).

| Step | Detail |
|---|---|
| Endpoint | `POST https://catbox.moe/user/api.php` |
| Form fields | `reqtype=fileupload`, `fileToUpload=<file>`, optional `userHash` from `CATBOX_USERHASH` |
| Success | HTTP 200 with a plain-text `https://files.catbox.moe/<id>.<ext>` URL |
| Blocked | HTTP 412 "Invalid uploader" on datacenter IPs without a userhash — surfaced as an actionable error |
| Limit | 200 MB per file, any extension |
| Timeout | 120 s (`CATBOX_TIMEOUT_MS`) |

## Configuration

Everything is optional. See [`.env.example`](.env.example).

| Variable | Default | Description |
|---|---|---|
| `CATBOX_USERHASH` | _(empty)_ | Catbox account userhash. Required on datacenter hosts (Vercel/Render), where anonymous uploads get HTTP 412 |
| `CATBOX_API_URL` | `https://catbox.moe/user/api.php` | Override only if the provider moves |
| `CATBOX_TIMEOUT_MS` | `120000` | Upstream request timeout in milliseconds |
| `PUBLIC_BASE_URL` | request origin | Base used when building short links |
| `SHORTLINK_DB` | `data/shortlinks.json` | Where short-link mappings are stored |

> [!NOTE]
> Short-link mappings live in a JSON file. On serverless hosts (Vercel) the filesystem is ephemeral, so mappings reset on redeploy or cold start and old short links stop resolving. Point `SHORTLINK_DB` at a persistent path or swap the store for a database if that matters for your deployment. The uploaded files themselves are unaffected.

## Run it

Requirements: Node.js 20+, npm.

```bash
git clone https://github.com/raihan-rifat07/CatboxAPI.git
cd CatboxAPI
npm install
npm run dev          # http://localhost:3000
npm run build && npm run start   # production
```

Docker and Render are configured (`Dockerfile`, `render.yaml`); Vercel works as a standard Next.js deploy. No environment variables are required on any of them — set `CATBOX_USERHASH` only if you want permanent Catbox storage from a datacenter IP.

## Project structure

```text
CatboxAPI/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── health/route.ts
│   │   │   ├── shorten/route.ts
│   │   │   ├── shorten/[code]/route.ts
│   │   │   └── upload/route.ts
│   │   ├── s/[code]/route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── site-shell.tsx
│   │   └── upload-panel.tsx
│   └── lib/
│       ├── catbox-client.ts   Catbox upload adapter
│       ├── shortener.ts       short links + click stats
│       └── stats-logger.ts
├── public/                    favicon, icon, robots.txt
├── .env.example
├── Dockerfile
├── next.config.mjs
├── render.yaml
└── package.json
```

## Limitations

- **No delete link.** Neither provider flow here returns one. Do not treat an upload as deletable.
- **One file per request.** Send parallel requests for several files.
- **Short links on serverless.** See the note under Configuration.
- **Provider retention.** Catbox files stay unless inactive or abuse-reported, per Catbox policy. This app cannot extend or guarantee retention.

You are responsible for the content uploaded through your instance. Do not use it to host illegal, abusive, or infringing material; Catbox has its own terms and abuse policy.

## License

Copyright (C) 2026 Raihan A. (raihan-rifat07).
Licensed under the GNU Affero General Public License v3.0 (AGPL-3.0). See [LICENSE](LICENSE) for the full text.
