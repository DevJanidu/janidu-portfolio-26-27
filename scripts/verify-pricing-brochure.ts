import assert from "node:assert/strict";
import zlib from "node:zlib";
import { config } from "dotenv";
config({ path: ".env.local" });
config();

import {
  getPublicRegionalPricing,
  getPublicServices,
  getPublicSiteSettings,
} from "../lib/cms/queries";
import { renderWebsitePackagesPdfBuffer } from "../lib/pricing/pdf";
import {
  DEFAULT_REGIONAL_PRICING,
  isMarketStartingPrice,
  resolvePackageDefinitions,
} from "../lib/regional-pricing";

function countPages(buf: Buffer): { count: number; hasTextOps: boolean; hasA4: boolean } {
  const raw = buf.toString("latin1");
  const counts = [...raw.matchAll(/\/Count\s+(\d+)/g)].map((m) => Number(m[1]));
  const count = counts.length > 0 ? Math.max(...counts) : 0;
  const hasA4 = /\/MediaBox\s*\[\s*0\s+0\s+595\.2[78]\d*\s+841\.89\d*\s*\]/.test(raw);

  const streams: string[] = [];
  let idx = 0;
  while (true) {
    const start = raw.indexOf("stream", idx);
    if (start === -1) break;
    let bodyStart = start + 6;
    if (raw[bodyStart] === "\r" && raw[bodyStart + 1] === "\n") bodyStart += 2;
    else if (raw[bodyStart] === "\n") bodyStart += 1;
    const end = raw.indexOf("endstream", bodyStart);
    if (end === -1) break;
    const chunk = buf.subarray(bodyStart, end);
    try {
      streams.push(zlib.inflateSync(chunk).toString("latin1"));
    } catch {
      streams.push(chunk.toString("latin1"));
    }
    idx = end + 9;
  }
  const joined = streams.join("\n");
  const hasTextOps = joined.includes("BT") && (joined.includes("TJ") || joined.includes("Tj"));
  return { count, hasTextOps, hasA4 };
}

async function main() {
  console.log("Running DB-seeded Services, Regional Pricing & Brochure PDF verification...");

  // 1. Ensure DEFAULT_REGIONAL_PRICING has zero hardcoded prices
  for (const tier of Object.values(DEFAULT_REGIONAL_PRICING.packages)) {
    for (const val of Object.values(tier)) {
      assert.equal(val, null, "DEFAULT_REGIONAL_PRICING must never hardcode active prices");
    }
  }
  console.log("  [PASS] DEFAULT_REGIONAL_PRICING contains zero hardcoded prices");

  // 2. Verify Neon DB holds exact seeded prices & comparison rows
  const [pricing, services, siteSettings] = await Promise.all([
    getPublicRegionalPricing(),
    getPublicServices(),
    getPublicSiteSettings(),
  ]);

  assert.equal(pricing.packages.single_page.LK, 24900);
  assert.equal(pricing.packages.single_page.AU, 499);
  assert.equal(pricing.packages.single_page.US, 399);
  assert.equal(pricing.packages.single_page.GB, null);

  assert.equal(pricing.packages.business_website.LK, 49900);
  assert.equal(pricing.packages.business_website.AU, 1099);
  assert.equal(pricing.packages.business_website.US, 899);

  assert.equal(pricing.packages.premium_website.LK, 59900);
  assert.equal(pricing.packages.premium_website.AU, 1999);
  assert.equal(pricing.packages.premium_website.US, 1599);

  assert.equal(pricing.packages.custom_system.LK, null);
  assert.equal(isMarketStartingPrice(pricing, "business_website", "AU"), true);
  assert.equal(isMarketStartingPrice(pricing, "business_website", "US"), true);
  assert.equal(isMarketStartingPrice(pricing, "business_website", "LK"), false);
  assert.equal((pricing.comparisonRows || []).length, 15);
  assert.equal(resolvePackageDefinitions(pricing).length, 4);
  console.log("  [PASS] DB regional pricing & 15-row matrix verified (LK/AU/US seeded, GB/custom blank)");

  // 3. Verify seeded services table
  assert.ok(services.length >= 4, "Should have at least 4 seeded services in DB");
  for (const expectedName of [
    "Single Page Website",
    "Business Website",
    "Premium Website",
    "Website + Management System",
  ]) {
    assert.ok(
      services.some((s) => s.name === expectedName),
      `Seeded service "${expectedName}" missing from DB`
    );
  }
  console.log(`  [PASS] DB services table verified (${services.length} visible services)`);

  // 4. Render Website Packages Brochure PDF for AU, US, LK, GB
  for (const market of ["AU", "US", "LK", "GB"] as const) {
    const buf = await renderWebsitePackagesPdfBuffer({
      market,
      pricing,
      siteName: siteSettings?.siteName || "JaniduDev Studio",
      publicEmail: siteSettings?.publicEmail || "hello@janidudev.com",
      publicWhatsapp: siteSettings?.publicWhatsapp || "+94 71 463 8030",
      locationText: siteSettings?.locationText || "Kandy, Sri Lanka",
    });
    const stats = countPages(buf);
    assert.equal(stats.count, 4, `Brochure PDF for ${market} must be 4 pages (got ${stats.count})`);
    assert.equal(stats.hasA4, true, `Brochure PDF for ${market} must use A4 MediaBox`);
    assert.equal(stats.hasTextOps, true, `Brochure PDF for ${market} must emit selectable text`);
    console.log(`  [PASS] Brochure PDF ${market} rendered (${stats.count} A4 pages, ${buf.length}B)`);
  }

  console.log("All Services, Regional Pricing & Brochure PDF checks PASSED.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("[verify-pricing-brochure FAILED]", err);
    process.exit(1);
  });