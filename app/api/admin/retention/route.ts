import { NextResponse } from "next/server";
import { requireAdminApi, logActivity } from "@/lib/auth-guard";
import { runEnquiryRetention } from "@/lib/privacy/retention";
import { invalidateCacheTags } from "@/lib/cache/redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const report = await runEnquiryRetention({ mode: "dry_run" });
    return NextResponse.json(report, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (err) {
    console.error("[admin retention GET]", err);
    return NextResponse.json({ error: "Could not compute retention dry-run." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json().catch(() => ({}));
    const mode = body?.mode === "execute" ? "execute" : "dry_run";
    const report = await runEnquiryRetention({ mode });

    if (report.deletedCount > 0) {
      await invalidateCacheTags(["enquiries", "badges", "overview"]);
      await logActivity({
        actorUserId: auth.session.user.id,
        action: `Ran enquiry retention job (deleted ${report.deletedCount} expired enquiries)`,
        entityType: "retention",
      });
    }

    return NextResponse.json(report, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (err) {
    console.error("[admin retention POST]", err);
    return NextResponse.json({ error: "Retention run failed." }, { status: 500 });
  }
}
