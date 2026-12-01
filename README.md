<div align="center">

![CatboxAPI banner](docs/banner.png)

# CatboxAPI

**Drop a file. Get a direct link. A clean, dark guest uploader for [catbox.moe](https://catbox.moe) — no account, no API key, up to 200 MB per file.**

[![Next.js](https://img.shields.io/badge/Next.js-15.5.2-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.1.1-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![Node](https://img.shields.io/badge/Node-%3E%3D%2020-3c873a?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Provider](https://img.shields.io/badge/provider-catbox.moe-FF5C1A?style=flat-square)](https://catbox.moe)
[![Guest cap](https://img.shields.io/badge/guest%20cap-200%20MB-FF5C1A?style=flat-square)](#features)
[![Deploy](https://img.shields.io/badge/deploy-Render%20%7C%20Docker-0ea5e9?style=flat-square)](#self-hosting)

[Features](#features) · [API reference](#api-reference) · [Provider protocol](#provider-protocol) · [Architecture](#architecture) · [Self-hosting](#self-hosting) · [Limitations](#limitations) · [Changelog](#changelog)

</div>

---

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [API reference](#api-reference)
- [Provider protocol](#provider-protocol)
- [Architecture](#architecture)
- [Self-hosting](#self-hosting)
- [Configuration](#configuration)
- [Limitations](#limitations)
- [Changelog](#changelog)
- [Roadmap](#roadmap)
- [Contributing](#contributing)

---

## Overview

CatboxAPI is a single-purpose guest uploader for [catbox.moe](https://catbox.moe). The web UI is a dark, mono, orange-accented (`#FF5C1A`) single page — huge type, a stat card, drag-and-drop — and the backend is one API route that proxies the file straight to Catbox. Nothing is stored on this server: no database, no disk storage, no accounts.

Every upload returns a **direct file link** (`https://files.catbox.moe/<id>.<ext>`) you can hotlink, embed, or download as bytes. Files stay on Catbox unless inactive or abuse-reported.

> **Live demo:** none linked — the Render service (`catboxapi.onrender.com`) did not return 200 on `/api/health` when checked on 2026-12-01, so no Live Demo button is included rather than linking a dead URL. Deploy it yourself with the [Render blueprint](#self-hosting) and the health check will tell you it is up.

---

## Features

### Upload

| Feature | Details |
|---|---|
| Drag and drop | Drop a file anywhere on the dropzone, or click to pick one |
| Any file type | Images, video, audio, documents, archives — no allowlist |
| 200 MB guest cap | The biggest guest cap of the three mirrors; oversize files are rejected up front with a clear message |
| Live progress | Upload progress bar with stage label (`idle → uploading → done / error`) |
| One-click copy | Copy the share link to the clipboard; toast confirms or tells you to copy manually |
| Toasts | Sileo toasts for success, copy, and error states |

### Interface

| Feature | Details |
|---|---|
| Dark, mono design | Near-black surfaces, JetBrains Mono eyebrow labels, orange `#FF5C1A` accent |
| Stat card | Guest cap, link type, account and API-key status at a glance |
| Responsive | Single-column layout that works on desktop and mobile |
| Lucide icons | No emoji anywhere in the UI |

### API

| Feature | Details |
|---|---|
| One upload route | `POST /api/upload`, multipart `file` |
| Health probe | `GET /api/health` for deploy smoke checks |
| No auth | No token, key, or session needed for either endpoint |
| Structured errors | `{ ok: false, error }` with honest HTTP status codes (see [API reference](#api-reference)) |

### Deployment

| Feature | Details |
|---|---|
| Render blueprint | `render.yaml` — Docker, free plan, `/api/health` health check |
| Docker | Multi-stage `node:20-alpine` build, Next.js standalone output |
| Zero required env vars | The provider URL has a sane default; see [Configuration](#configuration) |

---

## API reference

Base URL: your deployment, e.g. `http://localhost:3000`.

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/upload` | Upload one file (multipart `file`) to Catbox as a guest |
| `GET` | `/api/health` | Liveness probe — `{ ok, service, provider, timestamp }` |

### `POST /api/upload`

**Request** — `multipart/form-data` with a single field:

| Field | Type | Required | Description |
|---|---|---|---|
| `file` | file | yes | The file to upload, max 200 MB |

**Success response** — `200`:

```json
{
  "ok": true,
  "shareUrl": "https://files.catbox.moe/b93hul.png",
  "directUrl": "https://files.catbox.moe/b93hul.png",
  "note": "Uploaded to Catbox — direct link."
}
```

`shareUrl` and `directUrl` are the same here: Catbox returns a direct file URL, not a preview page.

**Error response** — `{ ok: false, error }`:

```json
{ "ok": false, "error": "file is required" }
```

| Status | Meaning |
|---|---|
| `400` | No file in the request, or an empty file |
| `413` | File is larger than the 200 MB guest limit |
| `502` | Catbox was unreachable, timed out (120 s), or returned an unexpected response |

### `GET /api/health`

```json
{
  "ok": true,
  "service": "catbox-api",
  "provider": "https://catbox.moe",
  "timestamp": "2026-12-01T12:00:00.000Z"
}
```

### cURL examples

```bash
# Upload a file
curl -X POST http://localhost:3000/api/upload \
  -F "file=@photo.png"

# Health check
curl http://localhost:3000/api/health
```

### JavaScript example

```js
const form = new FormData();
form.set("file", file, file.name);
const res = await fetch("/api/upload", { method: "POST", body: form });
const data = await res.json(); // { ok, shareUrl, directUrl, note }
```

---

## Provider protocol

Catbox's documented user API — no key needed for guest uploads. Implemented in [`src/lib/catbox-client.ts`](src/lib/catbox-client.ts).

| Step | Detail |
|---|---|
| Endpoint | `POST https://catbox.moe/user/api.php` |
| Form fields | `reqtype=fileupload`, `fileToUpload=<file>`, optional `userHash` |
| Success | HTTP 200 + plain-text URL `https://files.catbox.moe/<id>.<ext>` |
| Errors | Plain-text error strings (non-200, or a body that is not a `files.catbox.moe` URL) |
| Guest limit | 200 MB per file, any extension |
| Timeout | 120 s (`CATBOX_TIMEOUT_MS`), browser `User-Agent` header sent |

**Verification (2026-11-30):** a 68 B test PNG uploaded through the Catbox web form in a real browser returned `https://files.catbox.moe/b93hul.png`, which opened as a direct 1×1 image. The server-side `/api/upload` route follows the documented API exactly but is **not yet verified from a server** — `catbox.moe` and `files.catbox.moe` both time out from the VM used to build this, so the route should work on Render / normal egress but has not been proven there yet.

---

## Architecture

```mermaid
flowchart LR
  subgraph Client
    UI[Web UI<br/>dark single page · drag & drop · progress · copy]
  end
  UI -->|multipart file| API
  subgraph CatboxAPI - Next.js 15
    API[POST /api/upload<br/>400 empty · 413 over 200 MB] --> CB[catbox-client.ts<br/>FormData · 120 s timeout]
    API --> H[GET /api/health]
  end
  CB -->|POST user/api.php<br/>reqtype=fileupload| UP[(catbox.moe)]
  UP -->|200 + plain-text URL| DL[(files.catbox.moe<br/>direct file link)]
  DL --> UI
```

No database, no disk storage, no queue — the file streams from the browser through the Next.js route to Catbox in a single request.

---

## Self-hosting

<details>
<summary><strong>Run locally</strong></summary>

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm run start
```

Requires Node.js 20+.

</details>

<details>
<summary><strong>Deploy on Render</strong></summary>

1. Push the project to GitHub.
2. In Render choose **New → Blueprint** and select the repository. `render.yaml` configures everything (Docker, free plan, health check on `/api/health`).
3. No env vars are required.

</details>

<details>
<summary><strong>Docker</strong></summary>

```bash
docker build -t catbox-api .
docker run -d --name catbox-api -p 3000:3000 catbox-api
```

Multi-stage `node:20-alpine` build; the runner stage ships the Next.js standalone output plus `public/`.

</details>

---

## Configuration

Everything is optional. A `.env` file in the project root is read by Next.js.

| Variable | Default | Description |
|---|---|---|
| `CATBOX_API_URL` | `https://catbox.moe/user/api.php` | Provider endpoint — override only if the provider moves |
| `CATBOX_TIMEOUT_MS` | `120000` | Upstream request timeout in milliseconds |

---

## Limitations

- **Server upload unverified.** The web-form upload was verified in a real browser (2026-11-30); the `/api/upload` route itself has not completed a live upload from a server yet, because Catbox times out from the build VM's egress. Verify once on Render with `curl -F "file=@test.png" <your-app>/api/upload`.
- **No delete link.** The UI has a slot for a `deleteUrl`, but the route does not return one — Catbox's guest flow returns only the file URL. Do not treat an upload as deletable.
- **No multi-file upload.** One file per request; send parallel requests for several files.
- **Provider-side retention.** Files stay unless inactive or abuse-reported, per Catbox's own policy — this app cannot extend or guarantee retention.
- **Single provider.** This repo is the Catbox mirror only. The sibling projects are [TmpfilesAPI](https://github.com/raihan-rifat07/TmpfilesAPI) (temporary, self-deleting files) and [UploadKonAPI](https://github.com/raihan-rifat07/UploadKonAPI).

### Responsible use

Catbox has its own terms of service and abuse policy. You are responsible for the content uploaded through your instance — do not use it to host illegal, abusive, or infringing material.

---

## Changelog

| Version | Date | Notes |
|---|---|---|
| v1.0.0 | 2026-11-30 | Standalone SfileX-style guest uploader, no key |
| v1.1.0 | 2026-11-30 | Own distinct UI (Sfile-inspired only) + anchor fix |
| _unreleased_ | 2026-12-01 | Sileo toasts and gooey search tabs (`00f5ed1`, on `main`, no tag yet) |

## Roadmap

- Verify `POST /api/upload` end-to-end on a live Render deploy and record the result here
- Multi-file queue in the UI
- Optional `userHash` support so uploads can be tied to a Catbox account

## Contributing

Small, focused pull requests are welcome. Keep the scope to one provider and one feature, keep the UI dark/orange and emoji-free, and do not add a database or server-side storage — the no-storage design is the point. Run `npm run typecheck` and `npm run build` before opening a PR.
