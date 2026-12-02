// ApiHubStats logger — Next.js 15 App Router route-handler wrapper.
// Uses after() so the log POST runs after the response is sent: it can
// never slow a response down. Fire-and-forget fetch, 500ms timeout,
// env-gated no-op, collector failures swallowed.
// Usage (in src/app/api/<route>/route.ts):
//   import { withStats } from "@/src/lib/stats-logger";
//   export const POST = withStats("catbox", "/api/upload", async (req) => { ... });
import { after, type NextRequest, type NextResponse } from "next/server";

const SENSITIVE = /(key|token|password|authorization|api_key|secret|passwd|auth)/i;

function redactQuery(search: URLSearchParams): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of search) out[k] = SENSITIVE.test(k) ? "***" : v;
  return out;
}
function redactPath(path: string): string {
  const q = path.indexOf("?");
  if (q === -1) return path;
  const qs = path.slice(q + 1).split("&").map((pair) => {
    const k = pair.split("=")[0];
    return SENSITIVE.test(k || "") ? `${k}=***` : pair;
  });
  return path.slice(0, q + 1) + qs.join("&");
}

export function withStats(
  apiId: string,
  endpoint: string,
  handler: (req: NextRequest) => Promise<NextResponse>,
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    const started = Date.now();
    const res = await handler(req);
    const collector = process.env.COLLECTOR_URL;
    const key = process.env.STATS_KEY;
    if (!collector || !key) return res; // env-gated no-op
    const url = new URL(req.url);
    const ms = Date.now() - started;
    after(() => {
      fetch(`${collector.replace(/\/$/, "")}/api/event`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Stats-Key": key },
        body: JSON.stringify({
          api: apiId, endpoint, method: req.method,
          path: redactPath(url.pathname + (url.search || "")),
          query: redactQuery(url.searchParams),
          ip: (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "",
          ua: req.headers.get("user-agent") || "",
          referer: req.headers.get("referer") || "",
          origin: req.headers.get("origin") || "",
          status: res.status, ms,
          size: Number(res.headers.get("content-length") || 0),
          headers: {
            "content-type": req.headers.get("content-type") || "",
            accept: req.headers.get("accept") || "",
          },
          bodySize: Number(req.headers.get("content-length") || 0),
          bodyType: req.headers.get("content-type") || "",
          rateLimited: res.status === 429,
          error: res.status >= 400 ? `HTTP ${res.status}` : "",
          ts: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(500),
      }).catch(() => {}); // collector down => swallow
    });
    return res;
  };
}
