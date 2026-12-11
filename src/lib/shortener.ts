import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

// TinyURL-style short links, stored in a JSON file.
// NOTE: on serverless hosts (Vercel) the filesystem is ephemeral, so links
// reset on redeploy/cold start. For production, point SHORTLINK_DB at a
// persistent path or swap this store for a real database (MongoDB/Turso).
const DB_PATH = process.env.SHORTLINK_DB || path.join(process.cwd(), "data", "shortlinks.json");

const CODE_ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const CODE_LENGTH = 6;
const ALIAS_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;
const MAX_URL_LENGTH = 8192;

export interface ShortLink {
  code: string;
  url: string;
  clicks: number;
  createdAt: string;
  lastClickedAt?: string | null;
  /** True only when this call created the mapping (used for HTTP status). */
  created?: boolean;
}

interface Entry {
  url: string;
  clicks: number;
  createdAt: string;
  lastClickedAt?: string;
}

// A Map (not a plain object) so codes like "constructor" or "__proto__"
// can never resolve through Object.prototype and crash the redirect.
type Store = Map<string, Entry>;

let cache: Store | null = null;

function isEntry(value: unknown): value is Entry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Partial<Entry>;
  return (
    typeof entry.url === "string" &&
    typeof entry.clicks === "number" &&
    Number.isFinite(entry.clicks) &&
    entry.clicks >= 0 &&
    typeof entry.createdAt === "string" &&
    (entry.lastClickedAt === undefined || typeof entry.lastClickedAt === "string")
  );
}

function load(): Store {
  if (cache) return cache;
  const store: Store = new Map();
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      for (const [code, entry] of Object.entries(parsed)) {
        if (isEntry(entry)) store.set(code, entry);
      }
    }
  } catch {
    // Missing or corrupt file: start empty rather than crash every request.
  }
  cache = store;
  return store;
}

function save(): void {
  try {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    // Write-then-rename so a crash mid-write cannot corrupt the store.
    const tmp = `${DB_PATH}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(Object.fromEntries(cache ?? []), null, 2));
    fs.renameSync(tmp, DB_PATH);
  } catch {
    // Read-only filesystem (serverless): keep serving from memory.
  }
}

function randomCode(): string {
  const bytes = crypto.randomBytes(CODE_LENGTH);
  let code = "";
  for (const byte of bytes) code += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  return code;
}

function normalizeUrl(value: unknown): string {
  if (typeof value !== "string" || value.trim().length > MAX_URL_LENGTH) {
    throw new Error("A valid http(s) URL is required.");
  }
  let parsed: URL;
  try {
    parsed = new URL(value.trim());
  } catch {
    throw new Error("A valid http(s) URL is required.");
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only http(s) URLs can be shortened.");
  }
  if (parsed.username || parsed.password) {
    // Credentials in a short link would leak to anyone with the code/stats.
    throw new Error("URLs with embedded credentials cannot be shortened.");
  }
  return parsed.toString();
}

/**
 * Creates (or returns the existing) short link for a long URL.
 * Auto-shorten on upload uses this, so the same file URL always maps
 * to the same code instead of minting a new one every time.
 */
export function createShortLink(longUrl: unknown, alias?: unknown): ShortLink {
  const url = normalizeUrl(longUrl);
  const store = load();

  if (alias !== undefined && alias !== null && alias !== "") {
    if (typeof alias !== "string" || !ALIAS_PATTERN.test(alias.trim())) {
      throw new Error("Alias must be 3-32 characters: letters, numbers, - or _.");
    }
    const custom = alias.trim();
    const existing = store.get(custom);
    if (existing && existing.url !== url) {
      throw new Error("That alias is already taken.");
    }
    if (!existing) {
      store.set(custom, { url, clicks: 0, createdAt: new Date().toISOString() });
      save();
      const entry = store.get(custom)!;
      return { code: custom, url, clicks: entry.clicks, createdAt: entry.createdAt, created: true };
    }
    return { code: custom, url, clicks: existing.clicks, createdAt: existing.createdAt, created: false };
  }

  for (const [code, entry] of store) {
    if (entry.url === url) {
      return { code, url, clicks: entry.clicks, createdAt: entry.createdAt, created: false };
    }
  }

  let code = randomCode();
  while (store.has(code)) code = randomCode();
  store.set(code, { url, clicks: 0, createdAt: new Date().toISOString() });
  save();
  return { code, url, clicks: 0, createdAt: store.get(code)!.createdAt, created: true };
}

export function resolveShortLink(code: string): { url: string } | null {
  const entry = load().get(code);
  if (!entry) return null;
  entry.clicks += 1;
  entry.lastClickedAt = new Date().toISOString();
  save();
  return entry;
}

export function shortLinkStats(code: string): ShortLink | null {
  const entry = load().get(code);
  if (!entry) return null;
  return {
    code,
    url: entry.url,
    clicks: entry.clicks,
    createdAt: entry.createdAt,
    lastClickedAt: entry.lastClickedAt ?? null,
  };
}

export function shortUrlFor(baseUrl: string, code: string): string {
  return `${baseUrl.replace(/\/$/, "")}/s/${code}`;
}
