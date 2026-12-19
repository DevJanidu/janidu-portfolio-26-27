import crypto from "crypto";
import { NextResponse } from "next/server";
import { asc, eq, isNull, sql } from "drizzle-orm";
import { requireAdminApi, logActivity } from "@/lib/auth-guard";
import { getDb, schema } from "@/lib/db";
import { revalidatePublicSite } from "@/lib/cms/revalidate";
import { cachedQuery } from "@/lib/cache/redis";
import { faqPayloadSchema } from "@/lib/validation/project";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const items = await cachedQuery(
      "adm:faqs:list",
      () =>
        getDb()
          .select()
          .from(schema.faqs)
          .where(isNull(schema.faqs.deletedAt))
          .orderBy(asc(schema.faqs.displayOrder), asc(schema.faqs.createdAt)),
      { ttlSeconds: 180, l1TtlSeconds: 20, tags: ["faqs"] }
    );
    return NextResponse.json({ items }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not load FAQs." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const raw = await request.json();
    const db = getDb();

    if (Array.isArray(raw.reorderIds)) {
      const ids = raw.reorderIds.map((x: unknown) => String(x || "").trim()).filter(Boolean);
      for (let i = 0; i < ids.length; i++) {
        await db
          .update(schema.faqs)
          .set({ displayOrder: i + 1, updatedAt: new Date() })
          .where(eq(schema.faqs.id, ids[i]));
      }
      await revalidatePublicSite([], ["faqs"]);
      return NextResponse.json({ reordered: true });
    }

    const parsed = faqPayloadSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid FAQ data." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.id) {
      const [updated] = await db
        .update(schema.faqs)
        .set({
          question: d.question,
          answer: d.answer,
          category: d.category,
          isVisible: d.isVisible,
          updatedAt: new Date(),
        })
        .where(eq(schema.faqs.id, d.id))
        .returning();
      if (!updated) return NextResponse.json({ error: "FAQ not found." }, { status: 404 });
      await revalidatePublicSite([], ["faqs"]);
      await logActivity({
        actorUserId: auth.session.user.id,
        action: `Updated FAQ "${updated.question.slice(0, 60)}"`,
        entityType: "faq",
        entityId: updated.id,
      });
      return NextResponse.json({ item: updated });
    }

    const maxOrderRes = await db
      .select({ max: sql<number>`coalesce(max(${schema.faqs.displayOrder}), 0)::int` })
      .from(schema.faqs);

    const [created] = await db
      .insert(schema.faqs)
      .values({
        id: crypto.randomUUID(),
        question: d.question,
        answer: d.answer,
        category: d.category,
        displayOrder: d.displayOrder ?? (maxOrderRes[0]?.max ?? 0) + 1,
        isVisible: d.isVisible,
      })
      .returning();

    await revalidatePublicSite([], ["faqs"]);
    await logActivity({
      actorUserId: auth.session.user.id,
      action: `Added FAQ "${created.question.slice(0, 60)}"`,
      entityType: "faq",
      entityId: created.id,
    });
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("[faqs POST]", err);
    return NextResponse.json({ error: "Could not save FAQ." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing FAQ id." }, { status: 400 });

  try {
    await getDb()
      .update(schema.faqs)
      .set({ deletedAt: new Date(), isVisible: false, updatedAt: new Date() })
      .where(eq(schema.faqs.id, id));
    await revalidatePublicSite([], ["faqs"]);
    await logActivity({
      actorUserId: auth.session.user.id,
      action: `Deleted FAQ`,
      entityType: "faq",
      entityId: id,
    });
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: "Could not delete FAQ." }, { status: 500 });
  }
}
