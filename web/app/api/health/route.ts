import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Captured at module init — survives until container restart.
const STARTED_AT = Date.now();

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "idx-intelligence",
    version: process.env.npm_package_version ?? "0.1.0",
    commit: process.env.GIT_COMMIT ?? null,
    uptimeSeconds: Math.round((Date.now() - STARTED_AT) / 1000),
    node: process.versions.node,
    now: new Date().toISOString(),
  });
}

// Cheap, no external calls. Coolify / Docker HEALTHCHECK can hit this safely —
// it won't return 503 just because Yahoo is rate-limiting us.
