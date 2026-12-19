import { revalidatePath } from "next/cache";
import { invalidateCacheTags, type CacheTag } from "@/lib/cache/redis";
import { notifyIndexNow } from "@/lib/seo/indexnow";

/**
 * Refreshes Redis + L1 caches AND Next.js ISR public website pages immediately
 * after an admin change.
 */
export async function revalidatePublicSite(
  extraPaths: string[] = [],
  tags: CacheTag[] = [
    "projects",
    "categories",
    "reviews",
    "content",
    "services",
    "settings",
    "faqs",
    "overview",
    "badges",
  ]
): Promise<void> {
  await invalidateCacheTags(tags);
  try {
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/pricing");
    revalidatePath("/services");
    revalidatePath("/services/[slug]", "page");
    revalidatePath("/industries/[slug]", "page");
    revalidatePath("/categories/[slug]", "page");
    revalidatePath("/projects/[slug]", "page");
    revalidatePath("/salon-concepts");
    revalidatePath("/reviews");
    revalidatePath("/sitemap.xml");
    revalidatePath("/llms.txt");
    for (const p of extraPaths) {
      if (p) revalidatePath(p);
    }
    void notifyIndexNow(["/", "/services", "/pricing", "/web-development-kandy", "/web-development-sri-lanka", ...extraPaths]);
  } catch {
    // Safe no-op outside Next.js request lifecycle (e.g., CLI scripts)
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}
