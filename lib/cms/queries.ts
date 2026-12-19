import { and, asc, desc, eq, isNull, ne } from "drizzle-orm";
import { getDb, isDatabaseConfigured, schema } from "@/lib/db";
import { cachedQuery } from "@/lib/cache/redis";
import {
  DEFAULT_REGIONAL_PRICING,
  sanitizeRegionalPricingConfig,
  type RegionalPricingConfig,
} from "@/lib/regional-pricing";

export interface PublicCategory {
  id: string;
  name: string;
  slug: string;
  sectionTitle: string;
  sectionSubtitle: string | null;
  description: string;
  coverUrl: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  projectCount: number;
}

export interface PublicProject {
  id: string;
  slug: string;
  title: string;
  categoryId: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  serviceCategory: string | null;
  classification: string;
  lifecycleStatus: string;
  status: string;
  projectType: string;
  shortDescription: string;
  fullDescription: string;
  briefText: string;
  whatIBuilt: string[];
  verifiedOutcomes: string[];
  palette: string | null;
  clientName: string | null;
  clientPermissionConfirmed: boolean;
  country: string | null;
  completedAt: string | null;
  liveUrl: string | null;
  demoUrl: string | null;
  customLinks: Array<{ label: string; url: string }>;
  thumbnailUrl: string | null;
  coverUrl: string | null;
  isFeatured: boolean;
  showOnHomepage: boolean;
  showInLiveShowcase: boolean;
  displayOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
  gallery: Array<{
    id: string;
    url: string;
    deviceType: string;
    title: string;
    caption: string;
    altText: string;
  }>;
}

export interface PublicService {
  id: string;
  name: string;
  servicePillar: string;
  description: string;
  features: string[];
  startingPrice: string | null;
  currency: string;
  deliveryEstimate: string | null;
  ctaLabel: string;
  ctaHref: string;
}

export interface PublicFaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  displayOrder: number;
}

export interface PublicPortfolioStats {
  totalPublishedProjects: number;
  caseStudyCount: number;
  designConceptCount: number;
  publishedCategoryCount: number;
  liveShowcaseCount: number;
}

export async function getPublicSiteSettings() {
  if (!isDatabaseConfigured()) return null;
  try {
    return await cachedQuery(
      "pub:settings",
      async () => {
        const rows = await getDb()
          .select()
          .from(schema.siteSettings)
          .where(eq(schema.siteSettings.id, "default"))
          .limit(1);
        return rows[0] ?? null;
      },
      { ttlSeconds: 300, l1TtlSeconds: 30, tags: ["settings"] }
    );
  } catch {
    return null;
  }
}

export async function getPublicRegionalPricing(): Promise<RegionalPricingConfig> {
  const settings = await getPublicSiteSettings();
  if (!settings?.regionalPricingJson) {
    return DEFAULT_REGIONAL_PRICING;
  }
  return sanitizeRegionalPricingConfig(settings.regionalPricingJson);
}

export async function getPublicCategories(): Promise<PublicCategory[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    return await cachedQuery(
      "pub:categories",
      async () => {
        const db = getDb();
        const [cats, projects, media] = await Promise.all([
          db
            .select()
            .from(schema.projectCategories)
            .where(
              and(
                eq(schema.projectCategories.status, "published"),
                eq(schema.projectCategories.isVisible, true),
                isNull(schema.projectCategories.deletedAt)
              )
            )
            .orderBy(asc(schema.projectCategories.displayOrder)),
          db
            .select({ id: schema.projects.id, categoryId: schema.projects.categoryId })
            .from(schema.projects)
            .where(
              and(
                eq(schema.projects.status, "published"),
                eq(schema.projects.isVisible, true),
                isNull(schema.projects.deletedAt)
              )
            ),
          db
            .select({ id: schema.mediaAssets.id, url: schema.mediaAssets.url })
            .from(schema.mediaAssets)
            .where(isNull(schema.mediaAssets.deletedAt)),
        ]);

        const mediaMap = new Map(media.map((m) => [m.id, m.url]));
        const countMap = new Map<string, number>();
        for (const p of projects) {
          if (p.categoryId) {
            countMap.set(p.categoryId, (countMap.get(p.categoryId) ?? 0) + 1);
          }
        }

        return cats.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          sectionTitle: c.sectionTitle,
          sectionSubtitle: c.sectionSubtitle,
          description: c.description,
          coverUrl: c.coverMediaId ? mediaMap.get(c.coverMediaId) ?? null : null,
          seoTitle: c.seoTitle,
          seoDescription: c.seoDescription,
          projectCount: countMap.get(c.id) ?? 0,
        }));
      },
      { ttlSeconds: 300, l1TtlSeconds: 30, tags: ["categories", "projects", "media"] }
    );
  } catch {
    return [];
  }
}

export async function getPublicProjects(): Promise<PublicProject[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    return await cachedQuery(
      "pub:projects:all",
      async () => {
        const db = getDb();
        const [projRows, catRows, mediaRows] = await Promise.all([
          db
            .select()
            .from(schema.projects)
            .where(
              and(
                eq(schema.projects.status, "published"),
                eq(schema.projects.isVisible, true),
                isNull(schema.projects.deletedAt)
              )
            )
            .orderBy(asc(schema.projects.displayOrder), desc(schema.projects.createdAt)),
          db
            .select({
              id: schema.projectCategories.id,
              slug: schema.projectCategories.slug,
              name: schema.projectCategories.name,
            })
            .from(schema.projectCategories)
            .where(isNull(schema.projectCategories.deletedAt)),
          db
            .select({ id: schema.mediaAssets.id, url: schema.mediaAssets.url })
            .from(schema.mediaAssets)
            .where(isNull(schema.mediaAssets.deletedAt)),
        ]);

        const catMap = new Map(catRows.map((c) => [c.id, c]));
        const mediaMap = new Map(mediaRows.map((m) => [m.id, m.url]));

        return projRows.map((p) => {
          const cat = p.categoryId ? catMap.get(p.categoryId) : undefined;
          const coverUrl = p.coverMediaId ? mediaMap.get(p.coverMediaId) ?? null : null;
          const thumbnailUrl =
            (p.thumbnailMediaId ? mediaMap.get(p.thumbnailMediaId) ?? null : null) || coverUrl;

          return {
            id: p.id,
            slug: p.slug,
            title: p.title,
            categoryId: p.categoryId,
            categorySlug: cat?.slug ?? null,
            categoryName: cat?.name ?? null,
            serviceCategory: p.serviceCategory ?? null,
            classification: p.classification,
            lifecycleStatus: p.lifecycleStatus || "completed",
            status: p.status,
            projectType: p.projectType,
            shortDescription: p.shortDescription,
            fullDescription: p.fullDescription,
            briefText: p.briefText,
            whatIBuilt: Array.isArray(p.whatIBuiltJson) ? p.whatIBuiltJson : [],
            verifiedOutcomes: Array.isArray(p.verifiedOutcomesJson) ? p.verifiedOutcomesJson : [],
            palette: p.palette,
            clientName: p.clientName,
            clientPermissionConfirmed: Boolean(p.clientPermissionConfirmed),
            country: p.country,
            completedAt: p.completedAt,
            liveUrl: p.liveUrl,
            demoUrl: p.demoUrl,
            customLinks: Array.isArray(p.customLinksJson) ? p.customLinksJson : [],
            thumbnailUrl,
            coverUrl,
            isFeatured: p.isFeatured,
            showOnHomepage: p.showOnHomepage,
            showInLiveShowcase: p.showInLiveShowcase,
            displayOrder: p.displayOrder,
            seoTitle: p.seoTitle,
            seoDescription: p.seoDescription,
            updatedAt:
              p.updatedAt instanceof Date ? p.updatedAt.toISOString() : String(p.updatedAt),
            gallery: [],
          };
        });
      },
      { ttlSeconds: 300, l1TtlSeconds: 30, tags: ["projects", "categories", "media"] }
    );
  } catch {
    return [];
  }
}

export async function getPublicPortfolioStats(): Promise<PublicPortfolioStats> {
  const [projects, categories] = await Promise.all([
    getPublicProjects(),
    getPublicCategories(),
  ]);
  const caseStudyCount = projects.filter((p) => p.classification === "client_work").length;
  const designConceptCount = projects.length - caseStudyCount;
  const liveShowcaseCount = projects.filter(
    (p) => p.showInLiveShowcase && Boolean(p.liveUrl || p.demoUrl)
  ).length;
  return {
    totalPublishedProjects: projects.length,
    caseStudyCount,
    designConceptCount,
    publishedCategoryCount: categories.length,
    liveShowcaseCount,
  };
}

export async function getPublicCategoryBySlug(slug: string): Promise<{
  category: PublicCategory;
  projects: PublicProject[];
} | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    const db = getDb();
    const catRows = await db
      .select()
      .from(schema.projectCategories)
      .where(
        and(
          eq(schema.projectCategories.slug, slug),
          eq(schema.projectCategories.status, "published"),
          eq(schema.projectCategories.isVisible, true),
          isNull(schema.projectCategories.deletedAt)
        )
      )
      .limit(1);

    const cat = catRows[0];
    if (!cat) return null;

    const [projRows, media] = await Promise.all([
      db
        .select()
        .from(schema.projects)
        .where(
          and(
            eq(schema.projects.categoryId, cat.id),
            eq(schema.projects.status, "published"),
            eq(schema.projects.isVisible, true),
            isNull(schema.projects.deletedAt)
          )
        )
        .orderBy(asc(schema.projects.displayOrder), desc(schema.projects.createdAt)),
      db
        .select({ id: schema.mediaAssets.id, url: schema.mediaAssets.url })
        .from(schema.mediaAssets)
        .where(isNull(schema.mediaAssets.deletedAt)),
    ]);

    const mediaMap = new Map(media.map((m) => [m.id, m.url]));

    const mappedProjects: PublicProject[] = projRows.map((p) => {
      const coverUrl = p.coverMediaId ? mediaMap.get(p.coverMediaId) ?? null : null;
      const thumbnailUrl =
        (p.thumbnailMediaId ? mediaMap.get(p.thumbnailMediaId) ?? null : null) || coverUrl;
      return {
        id: p.id,
        slug: p.slug,
        title: p.title,
        categoryId: p.categoryId,
        categorySlug: cat.slug,
        categoryName: cat.name,
        serviceCategory: p.serviceCategory ?? null,
        classification: p.classification,
        lifecycleStatus: p.lifecycleStatus || "completed",
        status: p.status,
        projectType: p.projectType,
        shortDescription: p.shortDescription,
        fullDescription: p.fullDescription,
        briefText: p.briefText,
        whatIBuilt: Array.isArray(p.whatIBuiltJson) ? p.whatIBuiltJson : [],
        verifiedOutcomes: Array.isArray(p.verifiedOutcomesJson) ? p.verifiedOutcomesJson : [],
        palette: p.palette,
        clientName: p.clientName,
        clientPermissionConfirmed: Boolean(p.clientPermissionConfirmed),
        country: p.country,
        completedAt: p.completedAt,
        liveUrl: p.liveUrl,
        demoUrl: p.demoUrl,
        customLinks: Array.isArray(p.customLinksJson) ? p.customLinksJson : [],
        thumbnailUrl,
        coverUrl,
        isFeatured: p.isFeatured,
        showOnHomepage: p.showOnHomepage,
        showInLiveShowcase: p.showInLiveShowcase,
        displayOrder: p.displayOrder,
        seoTitle: p.seoTitle,
        seoDescription: p.seoDescription,
        updatedAt:
          p.updatedAt instanceof Date ? p.updatedAt.toISOString() : String(p.updatedAt),
        gallery: [],
      };
    });

    return {
      category: {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        sectionTitle: cat.sectionTitle,
        sectionSubtitle: cat.sectionSubtitle,
        description: cat.description,
        coverUrl: cat.coverMediaId ? mediaMap.get(cat.coverMediaId) ?? null : null,
        seoTitle: cat.seoTitle,
        seoDescription: cat.seoDescription,
        projectCount: mappedProjects.length,
      },
      projects: mappedProjects,
    };
  } catch {
    return null;
  }
}

/**
 * Loads a project by slug.
 * - Public mode (allowPreview = false): strictly requires status='published' AND isVisible=true AND deletedAt IS NULL.
 * - Preview mode (allowPreview = true): caller MUST have verified an authenticated admin session first!
 *   Preview queries NEVER write to shared caches.
 */
export async function getPublicProjectBySlug(
  slug: string,
  options: { allowPreview?: boolean } = {}
): Promise<PublicProject | null> {
  if (!isDatabaseConfigured()) return null;
  const allowPreview = Boolean(options.allowPreview);

  const loadFromDb = async (): Promise<PublicProject | null> => {
    const db = getDb();
    const whereClause = allowPreview
      ? and(eq(schema.projects.slug, slug), isNull(schema.projects.deletedAt))
      : and(
          eq(schema.projects.slug, slug),
          eq(schema.projects.status, "published"),
          eq(schema.projects.isVisible, true),
          isNull(schema.projects.deletedAt)
        );

    const rows = await db
      .select()
      .from(schema.projects)
      .where(whereClause)
      .limit(1);

    const p = rows[0];
    if (!p) return null;

    const [catRows, galleryRows, mediaRows] = await Promise.all([
      p.categoryId
        ? db
            .select()
            .from(schema.projectCategories)
            .where(eq(schema.projectCategories.id, p.categoryId))
            .limit(1)
        : Promise.resolve([]),
      db
        .select()
        .from(schema.projectMedia)
        .where(eq(schema.projectMedia.projectId, p.id))
        .orderBy(asc(schema.projectMedia.displayOrder)),
      db
        .select({ id: schema.mediaAssets.id, url: schema.mediaAssets.url })
        .from(schema.mediaAssets)
        .where(isNull(schema.mediaAssets.deletedAt)),
    ]);

    const mediaMap = new Map(mediaRows.map((m) => [m.id, m.url]));
    const cat = catRows[0];
    const coverUrl = p.coverMediaId ? mediaMap.get(p.coverMediaId) ?? null : null;
    const thumbnailUrl =
      (p.thumbnailMediaId ? mediaMap.get(p.thumbnailMediaId) ?? null : null) || coverUrl;

    return {
      id: p.id,
      slug: p.slug,
      title: p.title,
      categoryId: p.categoryId,
      categorySlug: cat?.slug ?? null,
      categoryName: cat?.name ?? null,
      serviceCategory: p.serviceCategory ?? null,
      classification: p.classification,
      lifecycleStatus: p.lifecycleStatus || "completed",
      status: p.status,
      projectType: p.projectType,
      shortDescription: p.shortDescription,
      fullDescription: p.fullDescription,
      briefText: p.briefText,
      whatIBuilt: Array.isArray(p.whatIBuiltJson) ? p.whatIBuiltJson : [],
      verifiedOutcomes: Array.isArray(p.verifiedOutcomesJson) ? p.verifiedOutcomesJson : [],
      palette: p.palette,
      clientName: p.clientName,
      clientPermissionConfirmed: Boolean(p.clientPermissionConfirmed),
      country: p.country,
      completedAt: p.completedAt,
      liveUrl: p.liveUrl,
      demoUrl: p.demoUrl,
      customLinks: Array.isArray(p.customLinksJson) ? p.customLinksJson : [],
      thumbnailUrl,
      coverUrl,
      isFeatured: p.isFeatured,
      showOnHomepage: p.showOnHomepage,
      showInLiveShowcase: p.showInLiveShowcase,
      displayOrder: p.displayOrder,
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
      updatedAt:
        p.updatedAt instanceof Date ? p.updatedAt.toISOString() : String(p.updatedAt),
      gallery: galleryRows
        .map((g) => ({
          id: g.id,
          url: mediaMap.get(g.mediaId) ?? "",
          deviceType: g.deviceType,
          title: g.title,
          caption: g.caption,
          altText: g.altText || p.title,
        }))
        .filter((g) => Boolean(g.url)),
    };
  };

  try {
    if (allowPreview) {
      // NEVER cache authenticated preview responses in shared Redis or L1 caches!
      return await loadFromDb();
    }
    // Never cache null responses (prevents stale 404 after publishing) and avoid per-instance L1 staleness
    const cached = await cachedQuery(`pub:project:${slug}`, loadFromDb, {
      ttlSeconds: 300,
      l1TtlSeconds: 0,
      tags: ["projects", "categories", "media"],
      skipCacheIfNull: true,
    });
    return cached;
  } catch {
    return null;
  }
}

export async function getRelatedPublicProjects(
  excludeSlug: string,
  limit = 4
): Promise<PublicProject[]> {
  const all = await getPublicProjects();
  return all.filter((p) => p.slug !== excludeSlug).slice(0, limit);
}

export async function getPublicServices(): Promise<PublicService[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    return await cachedQuery(
      "pub:services",
      async () => {
        const rows = await getDb()
          .select()
          .from(schema.services)
          .where(and(eq(schema.services.isVisible, true), isNull(schema.services.deletedAt)))
          .orderBy(asc(schema.services.displayOrder));

        return rows.map((s) => ({
          id: s.id,
          name: s.name,
          servicePillar: s.servicePillar || "website_development",
          description: s.description,
          features: Array.isArray(s.featuresJson) ? s.featuresJson : [],
          startingPrice: s.startingPrice,
          currency: s.currency,
          deliveryEstimate: s.deliveryEstimate,
          ctaLabel: s.ctaLabel,
          ctaHref: s.ctaHref,
        }));
      },
      { ttlSeconds: 300, l1TtlSeconds: 30, tags: ["services"] }
    );
  } catch {
    return [];
  }
}

export async function getPublicFaqs(): Promise<PublicFaqItem[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    return await cachedQuery(
      "pub:faqs",
      async () => {
        const rows = await getDb()
          .select()
          .from(schema.faqs)
          .where(and(eq(schema.faqs.isVisible, true), isNull(schema.faqs.deletedAt)))
          .orderBy(asc(schema.faqs.displayOrder), asc(schema.faqs.createdAt));

        return rows.map((f) => ({
          id: f.id,
          question: f.question,
          answer: f.answer,
          category: f.category,
          displayOrder: f.displayOrder,
        }));
      },
      { ttlSeconds: 300, l1TtlSeconds: 30, tags: ["faqs"] }
    );
  } catch {
    return [];
  }
}

export async function getPublicCustomSections() {
  if (!isDatabaseConfigured()) return [];
  try {
    return await cachedQuery(
      "pub:sections:home",
      () =>
        getDb()
          .select()
          .from(schema.websiteSections)
          .where(
            and(
              eq(schema.websiteSections.pageKey, "home"),
              eq(schema.websiteSections.status, "published"),
              eq(schema.websiteSections.isVisible, true)
            )
          )
          .orderBy(asc(schema.websiteSections.displayOrder)),
      { ttlSeconds: 300, l1TtlSeconds: 30, tags: ["content"] }
    );
  } catch {
    return [];
  }
}

export async function getPublicProjectByIdExcluding(slug: string, excludeId: string) {
  const rows = await getDb()
    .select({ id: schema.projects.id })
    .from(schema.projects)
    .where(and(eq(schema.projects.slug, slug), ne(schema.projects.id, excludeId)))
    .limit(1);
  return rows[0] ?? null;
}
