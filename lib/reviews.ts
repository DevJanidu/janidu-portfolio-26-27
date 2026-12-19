import { ensureDatabaseSchema, getSql, isDatabaseConfigured } from "@/lib/db";
import { cachedQuery } from "@/lib/cache/redis";

export type PublishedReview = {
  id: string;
  rating: 1 | 2 | 3 | 4 | 5;
  projectName: string;
  comment: string;
  translation?: string;
  clientName: string;
  businessName?: string;
  location?: string;
  publishedAt: string; // ISO date YYYY-MM-DD
  featured?: boolean;
};

type DbReviewRow = {
  id: string;
  rating: number;
  project_name: string;
  comment: string;
  translation: string | null;
  client_name: string;
  business_name: string | null;
  country: string | null;
  published_at: string | Date;
  featured: boolean;
};

export type ReviewSummary = {
  count: number;
  average: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
};

export const MIN_REVIEWS_FOR_PRIMARY_NAV = 2;

function isValidRating(value: unknown): value is 1 | 2 | 3 | 4 | 5 {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
  );
}

function formatIsoDate(value: string | Date): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  const str = String(value);
  return str.length >= 10 ? str.slice(0, 10) : "2026-01-01";
}

/**
 * Fetches ONLY real, verified, approved, display-permissioned reviews from Neon Postgres.
 * Never falls back to hardcoded/sample JSON testimonials.
 */
export async function getPublishedReviews(): Promise<PublishedReview[]> {
  if (!isDatabaseConfigured()) return [];

  try {
    return await cachedQuery(
      "pub:reviews:published",
      async () => {
        await ensureDatabaseSchema();
        const sql = getSql();
        const rows = (await sql`
          SELECT
            id,
            rating,
            project_name,
            comment,
            translation,
            client_name,
            business_name,
            country,
            TO_CHAR(published_at, 'YYYY-MM-DD') AS published_at,
            featured
          FROM reviews
          WHERE approved = TRUE AND display_permission = TRUE AND deleted_at IS NULL
          ORDER BY published_at DESC, created_at DESC
        `) as DbReviewRow[];

        const sanitized: PublishedReview[] = [];
        for (const row of rows) {
          const ratingNum = Number(row.rating);
          if (!isValidRating(ratingNum)) continue;
          sanitized.push({
            id: row.id,
            rating: ratingNum,
            projectName: row.project_name,
            comment: row.comment,
            ...(row.translation ? { translation: row.translation } : {}),
            clientName: row.client_name,
            ...(row.business_name ? { businessName: row.business_name } : {}),
            ...(row.country ? { location: row.country } : {}),
            publishedAt: formatIsoDate(row.published_at),
            featured: Boolean(row.featured),
          });
        }

        return sanitized;
      },
      { ttlSeconds: 300, l1TtlSeconds: 30, tags: ["reviews"] }
    );
  } catch (err) {
    console.error("Failed to load verified reviews from Neon:", err);
    return [];
  }
}

export async function getFeaturedReviews(limit = 3): Promise<PublishedReview[]> {
  const all = await getPublishedReviews();
  if (all.length === 0) return [];
  const featured = all.filter((r) => r.featured);
  const rest = all.filter((r) => !r.featured);
  return [...featured, ...rest].slice(0, limit);
}

export function computeReviewSummary(
  reviews: PublishedReview[]
): ReviewSummary | null {
  if (reviews.length === 0) return null;

  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  let sum = 0;
  for (const r of reviews) {
    sum += r.rating;
    distribution[r.rating] += 1;
  }

  const average = Math.round((sum / reviews.length) * 10) / 10;
  return {
    count: reviews.length,
    average,
    distribution,
  };
}
