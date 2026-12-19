import crypto from "crypto";
import { NextResponse } from "next/server";
import { asc, desc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { requireAdminApi, logActivity } from "@/lib/auth-guard";
import { getDb, schema } from "@/lib/db";
import { revalidatePublicSite, slugify } from "@/lib/cms/revalidate";
import { cachedQuery } from "@/lib/cache/redis";
import { projectCreateSchema } from "@/lib/validation/project";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const url = new URL(request.url);
    const trashed = url.searchParams.get("trashed") === "true";

    const items = await cachedQuery(
      `adm:projects:${trashed ? "trashed" : "active"}`,
      async () => {
        const db = getDb();
        const [rows, cats, media] = await Promise.all([
          db
            .select()
            .from(schema.projects)
            .where(trashed ? isNotNull(schema.projects.deletedAt) : isNull(schema.projects.deletedAt))
            .orderBy(asc(schema.projects.displayOrder), desc(schema.projects.createdAt)),
          db
            .select({ id: schema.projectCategories.id, name: schema.projectCategories.name })
            .from(schema.projectCategories),
          db
            .select({ id: schema.mediaAssets.id, url: schema.mediaAssets.url })
            .from(schema.mediaAssets),
        ]);

        const catMap = new Map(cats.map((c) => [c.id, c.name]));
        const mediaMap = new Map(media.map((m) => [m.id, m.url]));

        return rows.map((p) => {
          const coverUrl = p.coverMediaId ? mediaMap.get(p.coverMediaId) ?? null : null;
          const thumbnailUrl =
            (p.thumbnailMediaId ? mediaMap.get(p.thumbnailMediaId) ?? null : null) || coverUrl;
          return {
            ...p,
            categoryName: p.categoryId ? catMap.get(p.categoryId) ?? "Uncategorized" : "Uncategorized",
            coverUrl,
            thumbnailUrl,
          };
        });
      },
      { ttlSeconds: 180, l1TtlSeconds: 20, tags: ["projects", "categories", "media"] }
    );

    return NextResponse.json(
      { items },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not load projects." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const raw = await request.json();

    // Handle atomic reorder
    if (Array.isArray(raw.reorderIds)) {
      const ids = raw.reorderIds.map((x: unknown) => String(x || "").trim()).filter(Boolean);
      if (ids.length === 0) {
        return NextResponse.json({ error: "No project IDs supplied." }, { status: 400 });
      }
      const db = getDb();
      for (let i = 0; i < ids.length; i++) {
        await db
          .update(schema.projects)
          .set({ displayOrder: i + 1, updatedAt: new Date() })
          .where(eq(schema.projects.id, ids[i]));
      }
      await revalidatePublicSite();
      await logActivity({
        actorUserId: auth.session.user.id,
        action: `Reordered ${ids.length} portfolio projects`,
        entityType: "project",
      });
      return NextResponse.json({ reordered: true });
    }

    const parsed = projectCreateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your project details." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();
    const requestedSlug = d.slug ? slugify(d.slug) : "";
    const baseSlug = requestedSlug || slugify(d.title) || `project-${Date.now()}`;

    const existingSlug = await db
      .select({ id: schema.projects.id })
      .from(schema.projects)
      .where(eq(schema.projects.slug, baseSlug))
      .limit(1);

    if (existingSlug.length > 0 && requestedSlug) {
      return NextResponse.json(
        { error: `The URL slug "${baseSlug}" is already in use. Please choose a unique slug.` },
        { status: 409 }
      );
    }

    const finalSlug =
      existingSlug.length > 0 ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const maxOrderRes = await db
      .select({ max: sql<number>`coalesce(max(${schema.projects.displayOrder}), 0)::int` })
      .from(schema.projects);

    const projectId = crypto.randomUUID();
    const [created] = await db
      .insert(schema.projects)
      .values({
        id: projectId,
        categoryId: d.categoryId || null,
        serviceCategory: d.serviceCategory || null,
        title: d.title,
        slug: finalSlug,
        classification: d.classification,
        projectType: d.projectType,
        shortDescription: d.shortDescription,
        fullDescription: d.fullDescription,
        briefText: d.briefText,
        whatIBuiltJson: d.whatIBuiltJson.filter(Boolean),
        verifiedOutcomesJson: d.verifiedOutcomesJson.filter(Boolean),
        palette: d.palette || null,
        clientName: d.clientName || null,
        clientPermissionConfirmed: Boolean(d.clientPermissionConfirmed),
        country: d.country || null,
        completedAt: d.completedAt || null,
        liveUrl: d.liveUrl || null,
        demoUrl: d.demoUrl || null,
        customLinksJson: d.customLinksJson.filter((l) => l.label && l.url),
        thumbnailMediaId: d.thumbnailMediaId || null,
        coverMediaId: d.coverMediaId || null,
        videoMediaId: d.videoMediaId || null,
        showInLiveShowcase: d.showInLiveShowcase,
        isFeatured: d.isFeatured,
        showOnHomepage: d.showOnHomepage,
        displayOrder: (maxOrderRes[0]?.max ?? 0) + 1,
        lifecycleStatus: d.lifecycleStatus,
        status: d.status,
        isVisible: d.status === "archived" ? false : d.isVisible,
        seoTitle: d.seoTitle || null,
        seoDescription: d.seoDescription || null,
      })
      .returning();

    if (d.galleryMediaIds && d.galleryMediaIds.length > 0) {
      for (let i = 0; i < d.galleryMediaIds.length; i++) {
        const g = d.galleryMediaIds[i];
        await db.insert(schema.projectMedia).values({
          id: crypto.randomUUID(),
          projectId,
          mediaId: g.mediaId,
          deviceType: g.deviceType,
          title: g.title || "",
          caption: g.caption || "",
          altText: g.altText || d.title,
          displayOrder: i + 1,
        });
      }
    }

    await revalidatePublicSite([`/projects/${created.slug}`], [
      "projects",
      "categories",
      "media",
      "overview",
      "badges",
    ]);
    await logActivity({
      actorUserId: auth.session.user.id,
      action: `Created project "${created.title}" (${created.status} / ${created.lifecycleStatus})`,
      entityType: "project",
      entityId: created.id,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("[projects POST]", err);
    return NextResponse.json(
      { error: "Could not create that project. Please try again." },
      { status: 500 }
    );
  }
}
