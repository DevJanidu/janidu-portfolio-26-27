import crypto from "crypto";
import { NextResponse } from "next/server";
import { isRetentionEnforcementEnabled, runEnquiryRetention } from "@/lib/privacy/retention";
import { invalidateCacheTags } from "@/lib/cache/redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function verifyBearerSecret(authHeader: string | null, expected: string): boolean {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  const provided = authHeader.slice(7).trim();
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Authenticated scheduled retention endpoint.
 * - Requires CRON_SECRET env variable and matching Bearer header.
 * - Runs in dry-run mode unless RETENTION_ENFORCEMENT_ENABLED=true is explicitly enabled.
 */
export async function GET(request: Request) {
  const expectedSecret = process.env.CRON_SECRET?.trim();
  if (!expectedSecret) {
    return NextResponse.json(
      { error: "Retention scheduler secret is not configured." },
      { status: 503 }
    );
  }

  if (!verifyBearerSecret(request.headers.get("authorization"), expectedSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const mode = isRetentionEnforcementEnabled() ? "execute" : "dry_run";
    const report = await runEnquiryRetention({ mode });

    if (report.deletedCount > 0) {
      await invalidateCacheTags(["enquiries", "badges", "overview"]);
    }

    return NextResponse.json(report, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (err) {
    console.error("[cron retention]", err);
    return NextResponse.json({ error: "Retention job failed." }, { status: 500 });
  }
}
