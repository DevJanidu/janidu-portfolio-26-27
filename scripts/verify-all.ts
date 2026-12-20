import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { config } from "dotenv";
config({ path: ".env.local" });

import {
  calculateCancellationRefund,
  computeDiscountDetails,
  formatRegionalPrice,
  normalizeMarketCode,
  sanitizeRegionalPricingConfig,
} from "../lib/regional-pricing";
import { projectCreateSchema } from "../lib/validation/project";
import {
  evaluateEnquiryRetentionEligibility,
  isRetentionEnforcementEnabled,
  runEnquiryRetention,
} from "../lib/privacy/retention";
import { getSql } from "../lib/db";

let passed = 0;
let failed = 0;

async function test(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL  ${name}`);
    console.error("       ", err instanceof Error ? err.message : err);
  }
}

function walkFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".next", ".git", "backups"].includes(entry.name)) continue;
      walkFiles(full, acc);
    } else if (/\.(ts|tsx|mjs|js)$/.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

async function main() {
  console.log("=== 1. Refund & Cancellation Formula Tests ===");
  await test("LKR 50k · 0% completed, 25k paid -> 25k refund", () => {
    const r = calculateCancellationRefund({ totalProjectFee: 50000, paidDevelopmentFee: 25000, evidencedCompletedWorkValue: 0 });
    assert.equal(r.refundAmount, 25000);
    assert.equal(r.additionalDevelopmentChargeDue, 0);
  });
  await test("LKR 50k · 25% (12.5k) completed, 25k paid -> 12.5k refund", () => {
    const r = calculateCancellationRefund({ totalProjectFee: 50000, paidDevelopmentFee: 25000, evidencedCompletedWorkValue: 12500 });
    assert.equal(r.refundAmount, 12500);
  });
  await test("LKR 50k · 50% (25k) completed, 25k paid -> 0 refund", () => {
    const r = calculateCancellationRefund({ totalProjectFee: 50000, paidDevelopmentFee: 25000, evidencedCompletedWorkValue: 25000 });
    assert.equal(r.refundAmount, 0);
  });
  await test("LKR 50k · 75% (37.5k) completed, 25k paid -> 0 refund, 0 additional charge", () => {
    const r = calculateCancellationRefund({ totalProjectFee: 50000, paidDevelopmentFee: 25000, evidencedCompletedWorkValue: 37500 });
    assert.equal(r.refundAmount, 0);
    assert.equal(r.additionalDevelopmentChargeDue, 0);
  });
  await test("LKR 50k · 80% (40k) completed, 50k prepaid -> 10k refund (no 80% no-refund cutoff)", () => {
    const r = calculateCancellationRefund({ totalProjectFee: 50000, paidDevelopmentFee: 50000, evidencedCompletedWorkValue: 40000 });
    assert.equal(r.refundAmount, 10000);
  });

  console.log("\n=== 2. Regional Pricing System Tests ===");
  await test("Supported markets LK, AU, US, GB normalize correctly; unknown returns null", () => {
    assert.equal(normalizeMarketCode("lk"), "LK");
    assert.equal(normalizeMarketCode("AU"), "AU");
    assert.equal(normalizeMarketCode("us"), "US");
    assert.equal(normalizeMarketCode("gb"), "GB");
    assert.equal(normalizeMarketCode("DE"), null);
    assert.equal(normalizeMarketCode(""), null);
    assert.equal(normalizeMarketCode(null), null);
  });
  await test("Explicit ISO currency codes formatted without ambiguous $; blank returns null (Request a quote)", () => {
    assert.equal(formatRegionalPrice(55000, "LK"), "LKR 55,000");
    assert.equal(formatRegionalPrice(1200, "AU"), "AUD 1,200");
    assert.equal(formatRegionalPrice(950, "US"), "USD 950");
    assert.equal(formatRegionalPrice(800, "GB"), "GBP 800");
    assert.equal(formatRegionalPrice(null, "US"), null);
    assert.equal(formatRegionalPrice(0, "LK"), null);
    assert.equal(formatRegionalPrice(1000, null), null);
  });
  await test("Sanitizer preserves independent market prices with zero cross-currency conversion", () => {
    const cfg = sanitizeRegionalPricingConfig({
      packages: { single_page: { LK: 45000, AU: null, US: "650", GB: -10 } },
    });
    assert.equal(cfg.packages.single_page.LK, 45000);
    assert.equal(cfg.packages.single_page.AU, null);
    assert.equal(cfg.packages.single_page.US, 650);
    assert.equal(cfg.packages.single_page.GB, null);
  });
  await test("Package discount sanitizer and 79,900 -> 59,900 (25% off) math compute accurately", () => {
    const cfg = sanitizeRegionalPricingConfig({
      packages: { premium_website: { LK: 59900 } },
      packageDiscounts: {
        premium_website: {
          LK: { enabled: true, originalPrice: 79900, discountPercent: 25, label: "25% OFF" },
        },
      },
    });
    const d = computeDiscountDetails({
      currentPrice: cfg.packages.premium_website.LK,
      discount: cfg.packageDiscounts?.premium_website?.LK,
    });
    assert.equal(d.hasDiscount, true);
    assert.equal(d.originalPrice, 79900);
    assert.equal(d.savingsAmount, 20000);
    assert.equal(d.discountPercent, 25);
    assert.equal(d.label, "25% OFF");
  });

  console.log("\n=== 3. Project Validation & Lifecycle Separation Tests ===");
  await test("Rejects javascript: XSS URLs in liveUrl / demoUrl / customLinks", () => {
    const bad1 = projectCreateSchema.safeParse({ title: "Test", liveUrl: "javascript:alert(1)" });
    assert.equal(bad1.success, false);
    const bad2 = projectCreateSchema.safeParse({
      title: "Test",
      customLinksJson: [{ label: "Click", url: "javascript:void(0)" }],
    });
    assert.equal(bad2.success, false);
  });
  await test("Completed lifecycleStatus defaults publication status to draft (never auto-publishes)", () => {
    const parsed = projectCreateSchema.parse({
      title: "New Studio Build",
      lifecycleStatus: "completed",
    });
    assert.equal(parsed.lifecycleStatus, "completed");
    assert.equal(parsed.status, "draft");
  });

  console.log("\n=== 4. Data Retention & Universal Exclusion Tests ===");
  const now = new Date("2026-12-19T12:00:00Z");
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  await test("Spam > 30d with no exclusions -> eligible (spam_30d)", () => {
    const r = evaluateEnquiryRetentionEligibility(
      { id: "1", isSpam: true, status: "new", legalHold: false, createdAt: daysAgo(35) },
      now
    );
    assert.equal(r.eligible, true);
    if (r.eligible) assert.equal(r.rule, "spam_30d");
  });
  await test("Spam > 30d WITH legalHold -> EXCLUDED", () => {
    const r = evaluateEnquiryRetentionEligibility(
      { id: "2", isSpam: true, status: "new", legalHold: true, createdAt: daysAgo(60) },
      now
    );
    assert.equal(r.eligible, false);
  });
  await test("Spam > 30d WITH convertedClientId -> EXCLUDED", () => {
    const r = evaluateEnquiryRetentionEligibility(
      { id: "3", isSpam: true, status: "new", legalHold: false, convertedClientId: "cli_1", createdAt: daysAgo(60) },
      now
    );
    assert.equal(r.eligible, false);
  });
  await test("Spam > 30d WITH linkedProjectOrInvoice -> EXCLUDED", () => {
    const r = evaluateEnquiryRetentionEligibility(
      { id: "4", isSpam: true, status: "new", legalHold: false, hasLinkedProjectOrInvoice: true, createdAt: daysAgo(60) },
      now
    );
    assert.equal(r.eligible, false);
  });
  await test("Dormant non-spam > 90d (closed) -> eligible (dormant_90d)", () => {
    const r = evaluateEnquiryRetentionEligibility(
      { id: "5", isSpam: false, status: "closed", legalHold: false, createdAt: daysAgo(100), lastContactedAt: daysAgo(95) },
      now
    );
    assert.equal(r.eligible, true);
    if (r.eligible) assert.equal(r.rule, "dormant_90d");
  });
  await test("Active discussing/confirmed enquiry > 120d -> EXCLUDED", () => {
    const r = evaluateEnquiryRetentionEligibility(
      { id: "6", isSpam: false, status: "discussing", legalHold: false, createdAt: daysAgo(120) },
      now
    );
    assert.equal(r.eligible, false);
  });
  await test("Retention enforcement disabled by default & dry-run executes safely against Neon", async () => {
    assert.equal(isRetentionEnforcementEnabled(), false);
    const dry = await runEnquiryRetention({ mode: "dry_run" });
    assert.equal(dry.deletedCount, 0);
    assert.equal(dry.enforced, false);
    const blocked = await runEnquiryRetention({ mode: "execute" });
    assert.equal(blocked.deletedCount, 0);
    assert.equal(blocked.enforced, false);
    assert.ok(blocked.blockedReason && blocked.blockedReason.includes("disabled"));
  });

  console.log("\n=== 5. Hardcoded Project Removal & Database Integrity Tests ===");
  await test("Removed lib/salon-concepts.ts and data/published-reviews.json", () => {
    assert.equal(fs.existsSync(path.join(process.cwd(), "lib/salon-concepts.ts")), false);
    assert.equal(fs.existsSync(path.join(process.cwd(), "data/published-reviews.json")), false);
  });
  await test("Zero hardcoded demo URLs, sample arrays, or contradicted commercial claims in app/components/lib", () => {
    const forbidden = [
      "salon-demo-coral-eta",
      "lycolabs.com",
      "PREMIUM_LIVE_ITEMS",
      "published-reviews.json",
      "Free lifetime bug fixes",
      "Request a Free Demo",
      "Book a Free Consultation",
    ];
    const files = [
      ...walkFiles(path.join(process.cwd(), "app")),
      ...walkFiles(path.join(process.cwd(), "components")),
      ...walkFiles(path.join(process.cwd(), "lib")),
    ];
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      for (const needle of forbidden) {
        assert.equal(
          content.includes(needle),
          false,
          `Found forbidden reference "${needle}" in ${path.relative(process.cwd(), file)}`
        );
      }
    }
  });
  await test("Neon DB keeps legacy 14 demo concepts in Draft and keeps Top 5 previous work first", async () => {
    const sql = getSql();
    const rows = (await sql.query(`
      SELECT
        count(*) FILTER (WHERE classification IN ('demo', 'design_concept') AND status = 'published' AND is_visible = true)::int AS published_demo,
        count(*) FILTER (WHERE classification IN ('demo', 'design_concept') AND status = 'draft')::int AS draft_demo
      FROM projects WHERE deleted_at IS NULL
    `)) as Array<{ published_demo: number; draft_demo: number }>;
    assert.equal(rows[0].published_demo, 0);
    assert.ok(rows[0].draft_demo >= 14);
    const top5 = (await sql.query(`
      SELECT slug, display_order FROM projects
      WHERE deleted_at IS NULL AND status = 'published' AND is_visible = true AND classification = 'personal'
      ORDER BY display_order ASC, created_at DESC LIMIT 5
    `)) as Array<{ slug: string; display_order: number }>;
    if (top5.length > 0) {
      assert.deepEqual(
        top5.map((r) => r.slug),
        ["seren-isle", "theo-tuk-tuk-tours", "ceylon-table", "salon-website", "words-by-sade"]
      );
    }
  });

  console.log(`\n=== SUMMARY: ${passed} passed, ${failed} failed ===`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
