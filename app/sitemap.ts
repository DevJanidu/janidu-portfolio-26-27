import type { MetadataRoute } from "next";
import { and, eq, isNull } from "drizzle-orm";
import { INDUSTRY_PAGES, SERVICE_PILLARS, siteUrl } from "@/lib/data";
import { INSIGHTS_ARTICLES } from "@/lib/insights-data";
import { getPublicSiteSettings } from "@/lib/cms/queries";
import { getDb, isDatabaseConfigured, schema } from "@/lib/db";

export const dynamic = "force-dynamic";

const CORE_STATIC_DATE = new Date("2026-12-20T00:00:00.000Z");
const POLICY_DATE = new Date("2026-12-19T00:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const seenUrls = new Set<string>();
  const settings = await getPublicSiteSettings().catch(() => null);
  const settingsUpdated =
    settings?.updatedAt instanceof Date ? settings.updatedAt : CORE_STATIC_DATE;

  const entries: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: settingsUpdated, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/about`, lastModified: CORE_STATIC_DATE, changeFrequency: "monthly", priority: 0.85 },
    { url: `${siteUrl}/services`, lastModified: CORE_STATIC_DATE, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/web-development-kandy`, lastModified: CORE_STATIC_DATE, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/web-development-sri-lanka`, lastModified: CORE_STATIC_DATE, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/pricing`, lastModified: settingsUpdated, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/insights`, lastModified: CORE_STATIC_DATE, changeFrequency: "weekly", priority: 0.85 },
    { url: `${siteUrl}/contact`, lastModified: settingsUpdated, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/salon-details`, lastModified: CORE_STATIC_DATE, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/reviews`, lastModified: settingsUpdated, changeFrequency: "weekly", priority: 0.65 },
    { url: `${siteUrl}/terms`, lastModified: POLICY_DATE, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/refund-policy`, lastModified: POLICY_DATE, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/privacy-policy`, lastModified: POLICY_DATE, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/data-deletion`, lastModified: POLICY_DATE, changeFrequency: "yearly", priority: 0.3 },
  ];

  for (const s of SERVICE_PILLARS) {
    entries.push({
      url: `${siteUrl}/services/${s.slug}`,
      lastModified: CORE_STATIC_DATE,
      changeFrequency: "monthly",
      priority: 0.85,
    });
  }

  for (const ind of INDUSTRY_PAGES) {
    entries.push({
      url: `${siteUrl}/industries/${ind.slug}`,
      lastModified: CORE_STATIC_DATE,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const article of INSIGHTS_ARTICLES) {
    entries.push({
      url: `${siteUrl}/insights/${article.slug}`,
      lastModified: new Date(`${article.updatedAt}T00:00:00.000Z`),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const e of entries) seenUrls.add(e.url);

  try {
    if (isDatabaseConfigured()) {
      const db = getDb();
      const [cats, cmsProjects, latestSvcRows] = await Promise.all([
        db
          .select({
            slug: schema.projectCategories.slug,
            updatedAt: schema.projectCategories.updatedAt,
          })
          .from(schema.projectCategories)
          .where(
            and(
              eq(schema.projectCategories.status, "published"),
              eq(schema.projectCategories.isVisible, true),
              isNull(schema.projectCategories.deletedAt)
            )
          ),
        db
          .select({
            slug: schema.projects.slug,
            updatedAt: schema.projects.updatedAt,
            classification: schema.projects.classification,
          })
          .from(schema.projects)
          .where(
            and(
              eq(schema.projects.status, "published"),
              eq(schema.projects.isVisible, true),
              isNull(schema.projects.deletedAt)
            )
          ),
        db
          .select({ updatedAt: schema.services.updatedAt })
          .from(schema.services)
          .where(and(eq(schema.services.isVisible, true), isNull(schema.services.deletedAt))),
      ]);
      const latestServiceUpdated = latestSvcRows.reduce<Date>(
        (acc, r) => (r.updatedAt instanceof Date && r.updatedAt > acc ? r.updatedAt : acc),
        CORE_STATIC_DATE
      );
      const servicesEntry = entries.find((e) => e.url === `${siteUrl}/services`);
      if (servicesEntry) servicesEntry.lastModified = latestServiceUpdated;

      for (const c of cats) {
        const u = `${siteUrl}/categories/${c.slug}`;
        if (!seenUrls.has(u)) {
          seenUrls.add(u);
          entries.push({
            url: u,
            lastModified: c.updatedAt instanceof Date ? c.updatedAt : CORE_STATIC_DATE,
            changeFrequency: "weekly",
            priority: 0.85,
          });
        }
      }

      const publishedConcepts = cmsProjects.filter((p) => p.classification !== "client_work");
      if (publishedConcepts.length > 0) {
        const scUrl = `${siteUrl}/salon-concepts`;
        if (!seenUrls.has(scUrl)) {
          seenUrls.add(scUrl);
          const latestConceptDate = publishedConcepts.reduce<Date>(
            (acc, p) => (p.updatedAt instanceof Date && p.updatedAt > acc ? p.updatedAt : acc),
            CORE_STATIC_DATE
          );
          entries.push({
            url: scUrl,
            lastModified: latestConceptDate,
            changeFrequency: "weekly",
            priority: 0.8,
          });
        }
      }

      for (const p of cmsProjects) {
        const u = `${siteUrl}/projects/${p.slug}`;
        if (!seenUrls.has(u)) {
          seenUrls.add(u);
          entries.push({
            url: u,
            lastModified: p.updatedAt instanceof Date ? p.updatedAt : CORE_STATIC_DATE,
            changeFrequency: "monthly",
            priority: 0.8,
          });
        }
      }
    }
  } catch {
    // Fallback gracefully to canonical static routes
  }

  return entries;
}
