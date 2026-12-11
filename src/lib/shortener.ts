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

export interface ShortLink {
  code: string;
  url: string;
  clicks: number;
  createdAt: string;
  lastClickedAt?: string | null;
}

type Store = Record<string, { url: string; clicks: number; createdAt: string; lastClickedAt?: string }>;

let cache: Store | null = null;

function load(): Store {
  if (cache) return cache;
  let store: Store = {};
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
    if (parsed && typeof parsed === "object") store = parsed as Store;
  } catch {
    store = {};
  }
  cache = store;
  return store;
}

function save(): void {
  try {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(cache, null, 2));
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
  let parsed: URL;
  try {
    parsed = new URL(String(value ?? "").trim());
  } catch {
    throw new Error("A valid http(s) URL is required.");
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only http(s) URLs can be shortened.");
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
    const custom = String(alias).trim();
    if (!ALIAS_PATTERN.test(custom)) {
      throw new Error("Alias must be 3-32 characters: letters, numbers, - or _.");
    }
    if (store[custom] && store[custom].url !== url) {
      throw new Error("That alias is already taken.");
    }
    if (!store[custom]) {
      store[custom] = { url, clicks: 0, createdAt: new Date().toISOString() };
      save();
    }
    return { code: custom, url, clicks: store[custom].clicks, createdAt: store[custom].createdAt };
  }

  const existing = Object.entries(store).find(([, entry]) => entry.url === url);
  if (existing) {
    const [code, entry] = existing;
    return { code, url, clicks: entry.clicks, createdAt: entry.createdAt };
  }

  let code = randomCode();
  while (store[code]) code = randomCode();
  store[code] = { url, clicks: 0, createdAt: new Date().toISOString() };
  save();
  return { code, url, clicks: 0, createdAt: store[code].createdAt };
}

export function resolveShortLink(code: string): { url: string } | null {
  const store = load();
  const entry = store[code];
  if (!entry) return null;
  entry.clicks += 1;
  entry.lastClickedAt = new Date().toISOString();
  save();
  return entry;
}

export function shortLinkStats(code: string): ShortLink | null {
  const store = load();
  const entry = store[code];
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
