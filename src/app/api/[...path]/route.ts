import { NextResponse } from "next/server";

export const runtime = "nodejs";

// Unknown /api/* paths get JSON, not the HTML 404 page.
function notFound() {
  return NextResponse.json({ ok: false, error: "Endpoint not found." }, { status: 404 });
}

export const GET = notFound;
export const POST = notFound;
export const PUT = notFound;
export const PATCH = notFound;
export const DELETE = notFound;
