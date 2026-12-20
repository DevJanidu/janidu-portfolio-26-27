import { NextResponse } from "next/server";
import { and, desc, eq, ne } from "drizzle-orm";
import { requireAdminApi, logActivity } from "@/lib/auth-guard";
import { getDb, schema } from "@/lib/db";
import { revalidatePublicSite } from "@/lib/cms/revalidate";
import { sanitizeRegionalPricingConfig } from "@/lib/regional-pricing";
import { safeHttpUrlSchema } from "@/lib/validation/project";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const db = getDb();
    const [settingsRows, sessions] = await Promise.all([
      db
        .select()
        .from(schema.siteSettings)
        .where(eq(schema.siteSettings.id, "default"))
        .limit(1),
      db
        .select({
          id: schema.session.id,
          createdAt: schema.session.createdAt,
          expiresAt: schema.session.expiresAt,
          ipAddress: schema.session.ipAddress,
          userAgent: schema.session.userAgent,
        })
        .from(schema.session)
        .where(eq(schema.session.userId, auth.session.user.id))
        .orderBy(desc(schema.session.createdAt)),
    ]);

    const row = settingsRows[0] ?? null;

    return NextResponse.json(
      {
        settings: row
          ? {
              ...row,
              regionalPricingJson: sanitizeRegionalPricingConfig(row.regionalPricingJson),
            }
          : null,
        user: {
          name: auth.session.user.name,
          email: auth.session.user.email,
          twoFactorEnabled: auth.session.user.twoFactorEnabled,
        },
        currentSessionId: auth.session.session.id,
        devices: sessions,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not load your settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const db = getDb();
  try {
    const body = await request.json();

    if (body.action === "sign_out_other_devices") {
      await db
        .delete(schema.session)
        .where(
          and(
            eq(schema.session.userId, auth.session.user.id),
            ne(schema.session.id, auth.session.session.id)
          )
        );
      await logActivity({
        actorUserId: auth.session.user.id,
        action: "Signed out all other devices",
        entityType: "security",
      });
      return NextResponse.json({ signedOutOthers: true });
    }

    const updates: Partial<typeof schema.siteSettings.$inferInsert> = {
      updatedAt: new Date(),
    };
    const fields = [
      "siteName",
      "siteTagline",
      "publicEmail",
      "publicWhatsapp",
      "locationText",
      "clientMarketsText",
      "linkedinUrl",
      "defaultSeoTitle",
      "defaultSeoDescription",
      "showServicesSection",
      "snowfallThemeEnabled",
      "notifyNewEnquiry",
      "notifyNewReview",
      "notifySecurityAlerts",
    ] as const;

    for (const f of fields) {
      if (body[f] !== undefined) {
        (updates as Record<string, unknown>)[f] = body[f];
      }
    }

    if (Array.isArray(body.otherSocialsJson)) {
      const cleaned: Array<{ label: string; url: string }> = [];
      for (const item of body.otherSocialsJson) {
        const label = String(item?.label || "").trim().slice(0, 40);
        const url = String(item?.url || "").trim();
        if (!label || !url) continue;
        const ok = safeHttpUrlSchema.safeParse(url);
        if (!ok.success) {
          return NextResponse.json(
            { error: `Invalid social link URL for ${label}. URL must start with https:// or http://.` },
            { status: 400 }
          );
        }
        cleaned.push({ label, url });
      }
      updates.otherSocialsJson = cleaned;
    }

    if (body.regionalPricingJson !== undefined) {
      const sanitized = sanitizeRegionalPricingConfig(body.regionalPricingJson);
      sanitized.updatedAt = new Date().toISOString();
      updates.regionalPricingJson = sanitized;
    }

    if (body.legalMetaJson !== undefined && typeof body.legalMetaJson === "object") {
      updates.legalMetaJson = {
        effectiveDate: body.legalMetaJson?.effectiveDate
          ? String(body.legalMetaJson.effectiveDate).slice(0, 40)
          : undefined,
        policyVersion: body.legalMetaJson?.policyVersion
          ? String(body.legalMetaJson.policyVersion).slice(0, 40)
          : undefined,
      };
    }

    const [updated] = await db
      .update(schema.siteSettings)
      .set(updates)
      .where(eq(schema.siteSettings.id, "default"))
      .returning();

    await revalidatePublicSite(["/pricing", "/terms", "/refund-policy", "/privacy-policy", "/data-deletion"]);
    await logActivity({
      actorUserId: auth.session.user.id,
      action: body.regionalPricingJson !== undefined ? "Updated regional pricing & website settings" : "Updated website settings",
      entityType: "settings",
    });

    return NextResponse.json({ settings: updated });
  } catch (err) {
    console.error("[settings PATCH]", err);
    return NextResponse.json(
      { error: "Could not save your settings." },
      { status: 500 }
    );
  }
}
