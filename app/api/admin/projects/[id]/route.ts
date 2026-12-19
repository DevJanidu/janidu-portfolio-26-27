import crypto from "crypto";
import { NextResponse } from "next/server";
import { and, asc, eq, ne } from "drizzle-orm";
import { requireAdminApi, logActivity } from "@/lib/auth-guard";
import { getDb, schema } from "@/lib/db";
import { revalidatePublicSite, slugify } from "@/lib/cms/revalidate";
import { projectPatchSchema } from "@/lib/validation/project";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const db = getDb();

  try {
    const rows = await db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, id))
      .limit(1);

    const project = rows[0];
    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const [gallery, media] = await Promise.all([
      db
        .select()
        .from(schema.projectMedia)
        .where(eq(schema.projectMedia.projectId, id))
        .orderBy(asc(schema.projectMedia.displayOrder)),
      db.select({ id: schema.mediaAssets.id, url: schema.mediaAssets.url }).from(schema.mediaAssets),
    ]);

    const mediaMap = new Map(media.map((m) => [m.id, m.url]));

    return NextResponse.json(
      {
        item: {
          ...project,
          thumbnailUrl: project.thumbnailMediaId ? mediaMap.get(project.thumbnailMediaId) ?? null : null,
          coverUrl: project.coverMediaId ? mediaMap.get(project.coverMediaId) ?? null : null,
          gallery: gallery.map((g) => ({
            ...g,
            url: mediaMap.get(g.mediaId) ?? null,
          })),
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not load project details." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const db = getDb();

  try {
    const body = await request.json();

    const existingRows = await db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, id))
      .limit(1);
    const existing = existingRows[0];
    if (!existing) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    // Handle quick actions
    if (body.action === "restore") {
      const [restored] = await db
        .update(schema.projects)
        .set({ deletedAt: null, status: "draft", isVisible: false, updatedAt: new Date() })
        .where(eq(schema.projects.id, id))
        .returning();
      await revalidatePublicSite([`/projects/${restored.slug}`], ["projects", "categories", "media", "overview"]);
      await logActivity({
        actorUserId: auth.session.user.id,
        action: `Restored project "${restored.title}" from Trash (as Draft)`,
        entityType: "project",
        entityId: id,
      });
      return NextResponse.json({ item: restored });
    }

    if (body.action === "publish") {
      const [published] = await db
        .update(schema.projects)
        .set({ status: "published", isVisible: true, updatedAt: new Date() })
        .where(eq(schema.projects.id, id))
        .returning();
      await revalidatePublicSite([`/projects/${published.slug}`], ["projects", "categories", "media", "overview"]);
      await logActivity({
        actorUserId: auth.session.user.id,
        action: `Published project "${published.title}"`,
        entityType: "project",
        entityId: id,
      });
      return NextResponse.json({ item: published });
    }

    if (body.action === "unpublish") {
      const [unpublished] = await db
        .update(schema.projects)
        .set({ status: "draft", isVisible: false, updatedAt: new Date() })
        .where(eq(schema.projects.id, id))
        .returning();
      await revalidatePublicSite([`/projects/${unpublished.slug}`], ["projects", "categories", "media", "overview"]);
      await logActivity({
        actorUserId: auth.session.user.id,
        action: `Unpublished project "${unpublished.title}" to Draft`,
        entityType: "project",
        entityId: id,
      });
      return NextResponse.json({ item: unpublished });
    }

    if (body.action === "archive") {
      const [archived] = await db
        .update(schema.projects)
        .set({ status: "archived", isVisible: false, isFeatured: false, showInLiveShowcase: false, updatedAt: new Date() })
        .where(eq(schema.projects.id, id))
        .returning();
      await revalidatePublicSite([`/projects/${archived.slug}`], ["projects", "categories", "media", "overview"]);
      await logActivity({
        actorUserId: auth.session.user.id,
        action: `Archived project "${archived.title}"`,
        entityType: "project",
        entityId: id,
      });
      return NextResponse.json({ item: archived });
    }

    if (body.action === "duplicate") {
      const newId = crypto.randomUUID();
      const [copy] = await db
        .insert(schema.projects)
        .values({
          ...existing,
          id: newId,
          title: `${existing.title} (Copy)`,
          slug: `${existing.slug}-copy-${Date.now().toString().slice(-4)}`,
          status: "draft",
          isVisible: false,
          isFeatured: false,
          showOnHomepage: false,
          showInLiveShowcase: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
        })
        .returning();

      await revalidatePublicSite([], ["projects", "overview"]);
      await logActivity({
        actorUserId: auth.session.user.id,
        action: `Duplicated project "${existing.title}" as Draft`,
        entityType: "project",
        entityId: copy.id,
      });

      return NextResponse.json({ item: copy }, { status: 201 });
    }

    // Standard Zod-validated update
    const parsed = projectPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your project details." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updates: Partial<typeof schema.projects.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (d.title !== undefined) updates.title = d.title;
    if (d.categoryId !== undefined) updates.categoryId = d.categoryId || null;
    if (d.serviceCategory !== undefined) updates.serviceCategory = d.serviceCategory || null;
    if (d.classification !== undefined) updates.classification = d.classification;
    if (d.projectType !== undefined) updates.projectType = d.projectType;
    if (d.shortDescription !== undefined) updates.shortDescription = d.shortDescription;
    if (d.fullDescription !== undefined) updates.fullDescription = d.fullDescription;
    if (d.briefText !== undefined) updates.briefText = d.briefText;
    if (d.whatIBuiltJson !== undefined) updates.whatIBuiltJson = d.whatIBuiltJson.filter(Boolean);
    if (d.verifiedOutcomesJson !== undefined) updates.verifiedOutcomesJson = d.verifiedOutcomesJson.filter(Boolean);
    if (d.palette !== undefined) updates.palette = d.palette || null;
    if (d.clientName !== undefined) updates.clientName = d.clientName || null;
    if (d.clientPermissionConfirmed !== undefined) updates.clientPermissionConfirmed = d.clientPermissionConfirmed;
    if (d.country !== undefined) updates.country = d.country || null;
    if (d.completedAt !== undefined) updates.completedAt = d.completedAt || null;
    if (d.liveUrl !== undefined) updates.liveUrl = d.liveUrl || null;
    if (d.demoUrl !== undefined) updates.demoUrl = d.demoUrl || null;
    if (d.customLinksJson !== undefined) updates.customLinksJson = d.customLinksJson.filter((l) => l.label && l.url);
    if (d.thumbnailMediaId !== undefined) updates.thumbnailMediaId = d.thumbnailMediaId || null;
    if (d.coverMediaId !== undefined) updates.coverMediaId = d.coverMediaId || null;
    if (d.videoMediaId !== undefined) updates.videoMediaId = d.videoMediaId || null;
    if (d.showInLiveShowcase !== undefined) updates.showInLiveShowcase = d.showInLiveShowcase;
    if (d.isFeatured !== undefined) updates.isFeatured = d.isFeatured;
    if (d.showOnHomepage !== undefined) updates.showOnHomepage = d.showOnHomepage;
    if (d.lifecycleStatus !== undefined) {
      // Separation rule: changing lifecycleStatus NEVER automatically changes publication status!
      updates.lifecycleStatus = d.lifecycleStatus;
    }
    if (d.status !== undefined) {
      updates.status = d.status;
      if (d.status === "archived") {
        updates.isVisible = false;
      }
    }
    if (d.isVisible !== undefined && updates.status !== "archived") {
      updates.isVisible = d.isVisible;
    }
    if (d.seoTitle !== undefined) updates.seoTitle = d.seoTitle || null;
    if (d.seoDescription !== undefined) updates.seoDescription = d.seoDescription || null;

    if (typeof d.slug === "string" && d.slug.trim()) {
      const nextSlug = slugify(d.slug);
      if (!nextSlug) {
        return NextResponse.json({ error: "Please provide a valid URL slug." }, { status: 400 });
      }
      const conflict = await db
        .select({ id: schema.projects.id })
        .from(schema.projects)
        .where(and(eq(schema.projects.slug, nextSlug), ne(schema.projects.id, id)))
        .limit(1);
      if (conflict.length > 0) {
        return NextResponse.json(
          { error: `The URL slug "${nextSlug}" is already taken by another project.` },
          { status: 409 }
        );
      }
      updates.slug = nextSlug;
    }

    const [updated] = await db
      .update(schema.projects)
      .set(updates)
      .where(eq(schema.projects.id, id))
      .returning();

    if (Array.isArray(d.galleryMediaIds)) {
      await db.delete(schema.projectMedia).where(eq(schema.projectMedia.projectId, id));
      for (let i = 0; i < d.galleryMediaIds.length; i++) {
        const g = d.galleryMediaIds[i];
        await db.insert(schema.projectMedia).values({
          id: crypto.randomUUID(),
          projectId: id,
          mediaId: g.mediaId,
          deviceType: g.deviceType || "desktop",
          title: g.title || "",
          caption: g.caption || "",
          altText: g.altText || updated.title,
          displayOrder: i + 1,
        });
      }
    }

    const pathsToRevalidate = [`/projects/${existing.slug}`];
    if (updated.slug !== existing.slug) {
      pathsToRevalidate.push(`/projects/${updated.slug}`);
    }

    await revalidatePublicSite(pathsToRevalidate, [
      "projects",
      "categories",
      "media",
      "overview",
      "badges",
    ]);
    await logActivity({
      actorUserId: auth.session.user.id,
      action: `Updated project "${updated.title}" (${updated.status} / ${updated.lifecycleStatus})`,
      entityType: "project",
      entityId: updated.id,
    });

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("[projects PATCH]", err);
    return NextResponse.json(
      { error: "Could not save your project changes." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const db = getDb();
  const url = new URL(request.url);
  const permanent = url.searchParams.get("permanent") === "true";

  try {
    const existingRows = await db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, id))
      .limit(1);
    const existing = existingRows[0];
    if (!existing) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    if (permanent) {
      await db.delete(schema.projects).where(eq(schema.projects.id, id));
      await logActivity({
        actorUserId: auth.session.user.id,
        action: `Permanently deleted project "${existing.title}"`,
        entityType: "project",
        entityId: id,
      });
    } else {
      await db
        .update(schema.projects)
        .set({ deletedAt: new Date(), isVisible: false, status: "draft", updatedAt: new Date() })
        .where(eq(schema.projects.id, id));
      await logActivity({
        actorUserId: auth.session.user.id,
        action: `Moved project "${existing.title}" to Trash`,
        entityType: "project",
        entityId: id,
      });
    }

    await revalidatePublicSite([`/projects/${existing.slug}`], [
      "projects",
      "categories",
      "media",
      "overview",
      "badges",
    ]);
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Could not delete this project." },
      { status: 500 }
    );
  }
}
