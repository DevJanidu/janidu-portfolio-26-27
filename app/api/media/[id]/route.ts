import { NextResponse } from "next/server";
import { and, eq, isNull, or } from "drizzle-orm";
import { getDb, isDatabaseConfigured, schema } from "@/lib/db";
import { getSignedReadUrl, isNeonStorageConfigured } from "@/lib/storage";
import { cachedQuery } from "@/lib/cache/redis";
import { getAdminSession } from "@/lib/auth-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function isMediaAssetRestrictedToPrivateProject(mediaId: string): Promise<boolean> {
  const db = getDb();

  const [directProjects, galleryProjects, pubCategories, pubServices, settings] = await Promise.all([
    db
      .select({
        status: schema.projects.status,
        isVisible: schema.projects.isVisible,
        deletedAt: schema.projects.deletedAt,
      })
      .from(schema.projects)
      .where(
        or(
          eq(schema.projects.coverMediaId, mediaId),
          eq(schema.projects.thumbnailMediaId, mediaId),
          eq(schema.projects.videoMediaId, mediaId)
        )
      ),
    db
      .select({
        status: schema.projects.status,
        isVisible: schema.projects.isVisible,
        deletedAt: schema.projects.deletedAt,
      })
      .from(schema.projectMedia)
      .innerJoin(schema.projects, eq(schema.projectMedia.projectId, schema.projects.id))
      .where(eq(schema.projectMedia.mediaId, mediaId)),
    db
      .select({ id: schema.projectCategories.id })
      .from(schema.projectCategories)
      .where(
        and(
          eq(schema.projectCategories.coverMediaId, mediaId),
          eq(schema.projectCategories.status, "published"),
          eq(schema.projectCategories.isVisible, true),
          isNull(schema.projectCategories.deletedAt)
        )
      )
      .limit(1),
    db
      .select({ id: schema.services.id })
      .from(schema.services)
      .where(
        and(
          eq(schema.services.mediaId, mediaId),
          eq(schema.services.isVisible, true),
          isNull(schema.services.deletedAt)
        )
      )
      .limit(1),
    db
      .select({ id: schema.siteSettings.id })
      .from(schema.siteSettings)
      .where(
        or(
          eq(schema.siteSettings.logoMediaId, mediaId),
          eq(schema.siteSettings.faviconMediaId, mediaId)
        )
      )
      .limit(1),
  ]);

  if (pubCategories.length > 0 || pubServices.length > 0 || settings.length > 0) {
    return false;
  }

  const linkedProjects = [...directProjects, ...galleryProjects];
  if (linkedProjects.length === 0) {
    return false;
  }

  const hasPublishedOwner = linkedProjects.some(
    (p) => p.status === "published" && p.isVisible && !p.deletedAt
  );
  return !hasPublishedOwner;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || !isDatabaseConfigured()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const db = getDb();
    const assetRows = await db
      .select()
      .from(schema.mediaAssets)
      .where(and(eq(schema.mediaAssets.id, id), isNull(schema.mediaAssets.deletedAt)))
      .limit(1);

    const asset = assetRows[0];
    if (!asset) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const restricted =
      asset.folder === "private" || (await isMediaAssetRestrictedToPrivateProject(id));

    if (restricted) {
      const admin = await getAdminSession();
      if (!admin) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }

      let destination: string | URL | null = null;
      if (asset.storageProvider === "local_static") {
        destination = new URL(asset.url, request.url);
      } else if (asset.objectKey && isNeonStorageConfigured()) {
        destination = await getSignedReadUrl(asset.objectKey, 300);
      }
      if (!destination) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }

      const res = NextResponse.redirect(destination, 302);
      res.headers.set("Cache-Control", "private, no-store, max-age=0");
      res.headers.set("Vary", "Cookie");
      return res;
    }

    const resolved = await cachedQuery<{ kind: "local" | "signed"; target: string } | null>(
      `media:signed:${id}`,
      async () => {
        if (asset.storageProvider === "local_static") {
          return { kind: "local", target: asset.url };
        }
        if (asset.objectKey && isNeonStorageConfigured()) {
          const signed = await getSignedReadUrl(asset.objectKey, 900);
          return { kind: "signed", target: signed };
        }
        return null;
      },
      { ttlSeconds: 600, l1TtlSeconds: 60, tags: ["media", "projects"] }
    );

    if (!resolved) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const destination =
      resolved.kind === "local"
        ? new URL(resolved.target, request.url)
        : resolved.target;

    const res = NextResponse.redirect(destination, 302);
    res.headers.set("Cache-Control", "public, max-age=300, stale-while-revalidate=60");
    return res;
  } catch {
    return NextResponse.json({ error: "Could not load file" }, { status: 500 });
  }
}
