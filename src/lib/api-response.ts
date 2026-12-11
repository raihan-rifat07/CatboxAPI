import { NextResponse } from "next/server";

/** Consistent JSON 405 for API routes (Next's default is empty text/plain). */
export function methodNotAllowed(allow: string) {
  return NextResponse.json(
    { ok: false, error: "Method not allowed." },
    { status: 405, headers: { Allow: allow } }
  );
}
