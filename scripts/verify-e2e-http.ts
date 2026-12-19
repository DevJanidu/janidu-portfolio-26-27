import { config } from "dotenv";
config({ path: ".env.local" });

import { getDb } from "../lib/db";
import { projects, projectMedia, inquiries, privacyRequests } from "../lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { invalidateCacheTags } from "../lib/cache/redis";
import { runEnquiryRetention } from "../lib/privacy/retention";

const BASE = process.env.E2E_BASE_URL || "http://127.0.0.1:3000";

let passed = 0;
let failed = 0;

function pass(msg: string) {
  passed++;
  console.log(`  [PASS] ${msg}`);
}

function fail(msg: string) {
  failed++;
  console.error(`  [FAIL] ${msg}`);
}

function assert(cond: boolean, msg: string) {
  if (cond) pass(msg);
  else fail(msg);
}

async function main() {
  const db = getDb();
  console.log(`\n=== Live E2E, Security, Cache & Lifecycle Verification (${BASE}) ===\n`);

  // 1. Public Routes HTTP 200
  console.log("1. Public Routes & Redirects");
  const publicRoutes = [
    "/",
    "/pricing",
    "/services",
    "/services/website-development",
    "/services/business-software",
    "/services/creative-services",
    "/industries/salon-spa-beauty",
    "/industries/bridal-makeup",
    "/industries/tourism-tour-guides",
    "/industries/restaurants-catering",
    "/industries/professional-services",
    "/industries/e-commerce",
    "/terms",
    "/refund-policy",
    "/privacy-policy",
    "/data-deletion",
    "/reviews",
    "/salon-concepts",
    "/sitemap.xml",
  ];

  let homeHtml = "";
  let refundHtml = "";
  let pricingHtml = "";
  let sitemapXml = "";

  for (const route of publicRoutes) {
    const res = await fetch(`${BASE}${route}`, { redirect: "manual" });
    const text = await res.text();
    assert(res.status === 200, `GET ${route} -> HTTP ${res.status}`);
    if (route === "/") homeHtml = text;
    if (route === "/refund-policy") refundHtml = text;
    if (route === "/pricing") pricingHtml = text;
    if (route === "/sitemap.xml") sitemapXml = text;
  }

  // Legacy /privacy -> 308 /privacy-policy
  const privacyRes = await fetch(`${BASE}/privacy`, { redirect: "manual" });
  const loc = privacyRes.headers.get("location") || "";
  assert(
    privacyRes.status === 308 && loc.endsWith("/privacy-policy"),
    `GET /privacy -> HTTP ${privacyRes.status} Location=${loc}`
  );

  // 2. Sitemap & Rendered Copy Verification
  console.log("\n2. Sitemap & Rendered SSR Copy Checks");
  assert(sitemapXml.includes("/refund-policy"), "sitemap.xml includes /refund-policy");
  assert(sitemapXml.includes("/privacy-policy"), "sitemap.xml includes /privacy-policy");
  assert(sitemapXml.includes("/services/website-development"), "sitemap.xml includes /services/website-development");
  assert(sitemapXml.includes("/industries/bridal-makeup"), "sitemap.xml includes /industries/bridal-makeup");
  assert(!sitemapXml.includes("/privacy</loc>"), "sitemap.xml excludes deprecated /privacy");
  assert(!sitemapXml.includes("/projects/milan-marble"), "sitemap.xml excludes draft demo project milan-marble");

  assert(homeHtml.includes("JaniduDev Studio"), "Home HTML uses JaniduDev Studio brand");
  assert(!homeHtml.includes("Free Consultation"), "Home HTML has zero 'Free Consultation' copy");
  assert(!homeHtml.includes("milan-marble"), "Home HTML does not render unpublished draft demo slugs");
  assert(
    refundHtml.includes("7–14 business days") || refundHtml.includes("7-14 business days"),
    "Refund policy renders 7-14 business days processing target"
  );
  assert(refundHtml.includes("50,000"), "Refund policy includes LKR 50,000 worked example");
  assert(
    pricingHtml.includes("Request a quote"),
    "Pricing page renders 'Request a quote' fallback when regional prices are unset"
  );

  // 3. Security: Admin Auth, Draft Isolation, Private Media, Region Cache Headers
  console.log("\n3. Security, Draft Isolation, Private Media & Cache Headers");
  const draftRes = await fetch(`${BASE}/projects/milan-marble`, { redirect: "manual" });
  assert(draftRes.status === 404, `Unauthenticated GET /projects/milan-marble (draft) -> HTTP ${draftRes.status}`);

  const previewRes = await fetch(`${BASE}/projects/milan-marble?preview=1`, { redirect: "manual" });
  assert(previewRes.status === 404, `Unauthenticated GET /projects/milan-marble?preview=1 -> HTTP ${previewRes.status}`);

  const ogRes = await fetch(`${BASE}/projects/milan-marble/opengraph-image`, { redirect: "manual" });
  assert(ogRes.status === 404, `Unauthenticated GET /projects/milan-marble/opengraph-image -> HTTP ${ogRes.status}`);

  for (const endpoint of [
    "/api/admin/projects",
    "/api/admin/faqs",
    "/api/admin/retention",
    "/api/admin/settings",
  ]) {
    const r = await fetch(`${BASE}${endpoint}`, { redirect: "manual" });
    assert(r.status === 401, `Unauthenticated GET ${endpoint} -> HTTP ${r.status}`);
  }

  const cronRes = await fetch(`${BASE}/api/cron/retention`, { redirect: "manual" });
  assert(
    cronRes.status === 401 || cronRes.status === 503,
    `Unauthenticated GET /api/cron/retention -> HTTP ${cronRes.status} (blocked)`
  );

  const draftMediaRows = await db
    .select({ mediaId: projectMedia.mediaId })
    .from(projectMedia)
    .limit(1);
  if (draftMediaRows.length > 0) {
    const mid = draftMediaRows[0].mediaId;
    const mediaRes = await fetch(`${BASE}/api/media/${mid}`, { redirect: "manual" });
    assert(
      mediaRes.status === 404,
      `Unauthenticated GET /api/media/${mid} (linked only to draft project) -> HTTP ${mediaRes.status}`
    );
  } else {
    pass("No draft-only media rows to test (skipped)");
  }

  const regAu = await fetch(`${BASE}/api/region`, { headers: { "x-vercel-ip-country": "AU" } });
  const regAuJson = await regAu.json();
  const regCc = regAu.headers.get("cache-control") || "";
  assert(
    regAu.status === 200 && regAuJson.suggestedMarket === "AU" && regCc.includes("no-store"),
    `GET /api/region (AU) -> suggestedMarket=${regAuJson.suggestedMarket}, Cache-Control=${regCc}`
  );

  const regDe = await fetch(`${BASE}/api/region`, { headers: { "x-vercel-ip-country": "DE" } });
  const regDeJson = await regDe.json();
  assert(
    regDe.status === 200 && regDeJson.suggestedMarket === null,
    `GET /api/region (DE unsupported) -> suggestedMarket=${regDeJson.suggestedMarket}`
  );

  // 4. Form Validation & Honeypot Checks (Zero DB Pollution)
  console.log("\n4. Contact & Privacy Request Validation + Honeypot Checks");
  const [{ count: inqBefore }] = await db.select({ count: sql<number>`count(*)::int` }).from(inquiries);
  const badContact = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "A", email: "invalid-email", message: "short" }),
  });
  assert(badContact.status === 400, `POST /api/contact invalid payload -> HTTP ${badContact.status}`);

  const botContact = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Bot Name",
      email: "bot@example.com",
      message: "Automated honeypot submission test message",
      company: "bot-filled-honeypot",
    }),
  });
  const [{ count: inqAfter }] = await db.select({ count: sql<number>`count(*)::int` }).from(inquiries);
  assert(
    botContact.status === 200 && inqBefore === inqAfter,
    `POST /api/contact honeypot -> HTTP ${botContact.status}, DB rows unchanged (${inqBefore} -> ${inqAfter})`
  );

  const [{ count: privBefore }] = await db.select({ count: sql<number>`count(*)::int` }).from(privacyRequests);
  const badPriv = await fetch(`${BASE}/api/privacy-request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "", email: "bad", requestType: "nope" }),
  });
  assert(badPriv.status === 400, `POST /api/privacy-request invalid payload -> HTTP ${badPriv.status}`);

  const botPriv = await fetch(`${BASE}/api/privacy-request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "bot@example.com",
      requestType: "access",
      details: "Automated honeypot submission test message",
      website: "https://spam.example",
    }),
  });
  const [{ count: privAfter }] = await db.select({ count: sql<number>`count(*)::int` }).from(privacyRequests);
  assert(
    botPriv.status === 200 && privBefore === privAfter,
    `POST /api/privacy-request honeypot -> HTTP ${botPriv.status}, DB rows unchanged (${privBefore} -> ${privAfter})`
  );

  // 5. Full Project Lifecycle Integration Test (with Guaranteed Cleanup)
  console.log("\n5. Full Project Lifecycle Test (Draft -> Completed/Draft -> Published -> Archived -> Cleanup)");
  const testId = "prj_e2e_verify_tmp";
  const testSlug = "e2e-verify-temp-project";

  try {
    await db.delete(projects).where(eq(projects.id, testId));
    await db.insert(projects).values({
      id: testId,
      title: "E2E Verification Case Study",
      slug: testSlug,
      classification: "client_work",
      projectType: "Bridal Website",
      shortDescription: "Temporary automated integration verification project.",
      fullDescription: "Verifies draft protection, lifecycle separation, dynamic route rendering, and sitemap updates.",
      status: "draft",
      lifecycleStatus: "in_progress",
      clientPermissionConfirmed: true,
      serviceCategory: "website_development",
      isVisible: false,
      isFeatured: false,
      displayOrder: 999,
      updatedAt: new Date(),
    });
    await invalidateCacheTags(["projects", "categories", "overview"]);

    const step1 = await fetch(`${BASE}/projects/${testSlug}`, { redirect: "manual" });
    assert(step1.status === 404, `Lifecycle Step 1 (Draft + In Progress) -> HTTP ${step1.status}`);

    await db
      .update(projects)
      .set({ lifecycleStatus: "completed", updatedAt: new Date() })
      .where(eq(projects.id, testId));
    await invalidateCacheTags(["projects", "categories", "overview"]);

    const step2 = await fetch(`${BASE}/projects/${testSlug}`, { redirect: "manual" });
    assert(
      step2.status === 404,
      `Lifecycle Step 2 (Draft + Completed — must NOT auto-publish) -> HTTP ${step2.status}`
    );

    await db
      .update(projects)
      .set({ status: "published", isVisible: true, updatedAt: new Date() })
      .where(eq(projects.id, testId));
    await invalidateCacheTags(["projects", "categories", "overview"]);

    const step3 = await fetch(`${BASE}/projects/${testSlug}`, { redirect: "manual" });
    const step3Html = await step3.text();
    assert(
      step3.status === 200 &&
        step3Html.includes("E2E Verification Case Study") &&
        step3Html.includes("Client Case Study"),
      `Lifecycle Step 3 (Published + Visible) -> HTTP ${step3.status} and renders title + classification`
    );

    const step3Sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
    assert(
      step3Sitemap.includes(`/projects/${testSlug}`),
      `Lifecycle Step 3b (Sitemap) -> dynamically includes /projects/${testSlug}`
    );

    await db
      .update(projects)
      .set({ status: "archived", isVisible: false, updatedAt: new Date() })
      .where(eq(projects.id, testId));
    await invalidateCacheTags(["projects", "categories", "overview"]);

    const step4 = await fetch(`${BASE}/projects/${testSlug}`, { redirect: "manual" });
    assert(step4.status === 404, `Lifecycle Step 4 (Archived) -> HTTP ${step4.status}`);
  } finally {
    await db.delete(projects).where(eq(projects.id, testId));
    await invalidateCacheTags(["projects", "categories", "overview"]);
  }

  const [{ count: leftover }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(projects)
    .where(eq(projects.id, testId));
  assert(leftover === 0, "Cleanup verified: 0 temporary E2E rows remaining in Neon DB");

  // 6. Retention Dry-Run & Disabled Enforcement Verification
  console.log("\n6. Retention Engine Dry-Run & Safe-Block Verification");
  const dryRun = await runEnquiryRetention({ mode: "dry_run" });
  assert(
    dryRun.mode === "dry_run" && dryRun.enforced === false && dryRun.deletedCount === 0,
    `Retention dry_run executed safely: eligibleSpam=${dryRun.eligibleSpamCount}, eligibleDormant=${dryRun.eligibleDormantCount}, excludedLegalHold=${dryRun.excludedLegalHoldCount}, excludedLinkedOrActive=${dryRun.excludedLinkedOrActiveCount}, deleted=0`
  );

  const blockedExec = await runEnquiryRetention({ mode: "execute" });
  assert(
    blockedExec.enforced === false && blockedExec.deletedCount === 0 && Boolean(blockedExec.blockedReason),
    `Retention execute mode safely BLOCKED while RETENTION_ENFORCEMENT_ENABLED!=true (deleted=${blockedExec.deletedCount})`
  );

  console.log(`\n=== E2E SUMMARY: ${passed} passed, ${failed} failed ===\n`);
  if (failed > 0) process.exit(1);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("E2E verification crashed:", err);
    process.exit(1);
  });
