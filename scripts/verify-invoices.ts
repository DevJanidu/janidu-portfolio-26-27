import assert from "node:assert/strict";
import zlib from "node:zlib";
import { eq } from "drizzle-orm";
import { config } from "dotenv";

config({ path: ".env.local" });
config();

import {
  getPresetsForRegion,
  INVOICE_REGIONS,
} from "../config/invoice-regions";
import { getDb, schema } from "../lib/db";
import {
  applyRegionSwitchToItems,
  computeInvoiceTotals,
  formatMinorCurrency,
  getAmountBarLabel,
  sanitizePdfFilename,
} from "../lib/invoices/calculations";
import { allocateNextInvoiceNumber } from "../lib/invoices/numbering";
import { getDynamicInvoicePackagePresets } from "../lib/invoices/settings";
import { renderInvoicePdfBuffer } from "../lib/invoices/pdf";
import type { InvoiceDocumentData } from "../lib/invoices/types";

function makeSampleDoc(overrides: Partial<InvoiceDocumentData> = {}): InvoiceDocumentData {
  const items = overrides.items || [
    {
      position: 0,
      name: "Premium Website",
      details: "Up to 48 pages, editable content, enquiry emails, analytics, SEO + AEO + GEO setup",
      qty: 1,
      rateMinor: 5990000,
      amountMinor: 5990000,
    },
  ];
  const stage = overrides.stage || "DEPOSIT";
  const status = overrides.status || "SENT";
  const totals = computeInvoiceTotals({
    items,
    discountMinor: overrides.discountMinor ?? 0,
    taxPercent: overrides.taxPercent ?? 0,
    stage,
    parentDepositMinor: overrides.depositReceivedMinor,
  });

  return {
    id: "inv_test",
    number: "JD-2026-TEST",
    region: "LK",
    currency: "LKR",
    status,
    stage,
    parentInvoiceId: null,
    parentInvoiceNumber: null,
    proposalRef: "PROP-2026-01",
    projectName: "Bloom Hair Studio Website",
    issueDate: "2026-04-15",
    dueDate: "2026-04-22",
    paidAt: null,
    paymentMethod: null,
    paymentDetails: "Bank: Sample Bank\nAccount name: Web by Janidu\nReference: invoice number",
    discountMinor: totals.discountMinor,
    taxPercent: totals.taxPercent,
    notes: "50% deposit is due to start the project. The remaining 50% is due before launch.",
    fromWhatsapp: "+94 71 463 8030",
    client: {
      id: "cli_test",
      name: "Sarah Miller",
      businessName: "Bloom Hair Studio",
      email: "sarah@bloomstudio.example",
      address: "42 Peradeniya Road, Kandy",
    },
    items: totals.items,
    subtotalMinor: totals.subtotalMinor,
    taxMinor: totals.taxMinor,
    totalMinor: totals.totalMinor,
    depositReceivedMinor: totals.depositReceivedMinor,
    amountDueMinor: totals.amountDueMinor,
    ...overrides,
  };
}

function extractPdfStats(buf: Buffer): {
  header: string;
  pageCount: number;
  hasA4Box: boolean;
  decompressedStreams: string;
} {
  const raw = buf.toString("latin1");
  const header = raw.slice(0, 8);
  const countMatches = [...raw.matchAll(/\/Count\s+(\d+)/g)].map((m) => Number(m[1]));
  const pageCount = countMatches.length > 0 ? Math.max(...countMatches) : 0;
  const hasA4Box = /\/MediaBox\s*\[\s*0\s+0\s+595\.2[78]\d*\s+841\.89\d*\s*\]/.test(raw);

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

  return {
    header,
    pageCount,
    hasA4Box,
    decompressedStreams: streams.join("\n"),
  };
}

async function run() {
  console.log("Running Invoice & Receipt acceptance tests (Section 10)...");

  // 1. LK Deposit invoice for Premium (LKR 59,900)
  const dynamicPresets = await getDynamicInvoicePackagePresets();
  const lkPresets = getPresetsForRegion("LK", dynamicPresets);
  const lkPremium = lkPresets.find((p) => p.name === "Premium Website");
  assert.ok(lkPremium, "LK Premium preset should exist");
  assert.equal(lkPremium.rateMinor, 5990000);

  const lkDepositTotals = computeInvoiceTotals({
    items: [{ name: lkPremium.name, details: lkPremium.details, qty: 1, rateMinor: lkPremium.rateMinor }],
    stage: "DEPOSIT",
  });
  assert.equal(formatMinorCurrency(lkDepositTotals.totalMinor, "LK"), "LKR 59,900.00");
  assert.equal(formatMinorCurrency(lkDepositTotals.amountDueMinor, "LK"), "LKR 29,950.00");
  assert.equal(getAmountBarLabel({ status: "SENT", stage: "DEPOSIT" }), "Deposit due now (50%)");
  console.log("  [PASS] Criterion 1: LK Premium deposit = Total LKR 59,900.00, Deposit due now (50%) LKR 29,950.00");

  // 2. Final invoice linked to deposit
  const finalTotals = computeInvoiceTotals({
    items: [{ name: lkPremium.name, details: lkPremium.details, qty: 1, rateMinor: lkPremium.rateMinor }],
    stage: "FINAL",
    parentDepositMinor: lkDepositTotals.amountDueMinor,
  });
  assert.equal(formatMinorCurrency(finalTotals.depositReceivedMinor, "LK"), "LKR 29,950.00");
  assert.equal(formatMinorCurrency(finalTotals.amountDueMinor, "LK"), "LKR 29,950.00");
  assert.equal(getAmountBarLabel({ status: "SENT", stage: "FINAL" }), "Balance due (50%)");
  console.log("  [PASS] Criterion 2: Final 50% balance = Deposit received LKR 29,950.00, Balance due LKR 29,950.00");

  // 3. Switch draft LK -> US re-prices Premium to US$1,599.00 & preserves custom item with warning
  const switched = applyRegionSwitchToItems(
    [
      { name: "Premium Website", details: lkPremium.details, qty: 1, rateMinor: 5990000 },
      { name: "Custom Migration", details: "Legacy data import", qty: 1, rateMinor: 1500000 },
    ],
    "LK",
    "US",
    dynamicPresets
  );
  assert.equal(formatMinorCurrency(switched.items[0].rateMinor, "US"), "US$1,599.00");
  assert.equal(switched.items[1].rateMinor, 1500000, "Custom item must keep its rate");
  assert.equal(switched.hasCustomItems, true, "Should warn user to check custom rates");
  assert.equal(getPresetsForRegion("UK", dynamicPresets).length, 0, "UK presets should remain unconfigured/hidden");
  console.log("  [PASS] Criterion 3: LK->US re-prices Premium to US$1,599.00 and flags custom items");

  // 4. Paid state changes title/filename to Receipt & Amount paid
  assert.equal(getAmountBarLabel({ status: "PAID", stage: "DEPOSIT" }), "Amount paid");
  const receiptName = sanitizePdfFilename({
    status: "PAID",
    number: "JD-2026-001",
    clientBusiness: "Bloom Hair Studio / Ltd!",
    clientName: "Sarah Miller",
  });
  assert.equal(receiptName, "Receipt JD-2026-001 Bloom Hair Studio Ltd.pdf");
  console.log("  [PASS] Criterion 4: Paid state switches bar to Amount paid & filename to Receipt");

  // 5. Concurrent sequential number allocation never collides (isolated test year 2099)
  const db = getDb();
  await db.delete(schema.invoiceCounters).where(eq(schema.invoiceCounters.year, 2099));
  const [n1, n2, n3] = await Promise.all([
    allocateNextInvoiceNumber(2099),
    allocateNextInvoiceNumber(2099),
    allocateNextInvoiceNumber(2099),
  ]);
  const distinct = new Set([n1.number, n2.number, n3.number]);
  assert.equal(distinct.size, 3, "Concurrent invoice allocations must never share a number");
  await db.delete(schema.invoiceCounters).where(eq(schema.invoiceCounters.year, 2099));
  console.log(`  [PASS] Criterion 5: Concurrent numbering unique (${[...distinct].join(", ")})`);

  // 6. PDF rendering: A4, <=8 items on 1 page, 20 items multi-page, real selectable text/fonts
  const doc1 = makeSampleDoc({ status: "PAID", paidAt: "2026-04-16", paymentMethod: "Bank transfer" });
  const pdfBuf1 = await renderInvoicePdfBuffer(doc1);
  const stats1 = extractPdfStats(pdfBuf1);
  assert.equal(stats1.header.startsWith("%PDF-"), true, "Must emit valid PDF header");
  assert.equal(stats1.pageCount, 1, "Single item invoice must fit on 1 page");
  assert.equal(stats1.hasA4Box, true, "PDF MediaBox must be A4 (595.28 x 841.89 pt)");
  assert.ok(
    stats1.decompressedStreams.includes("BT") && stats1.decompressedStreams.includes("TJ") ||
      stats1.decompressedStreams.includes("Tj"),
    "PDF content stream must use real text operators (selectable text, not rasterized image)"
  );
  assert.ok(
    pdfBuf1.toString("latin1").includes("Inter"),
    "Embedded Inter font must appear in PDF font descriptors"
  );

  const manyItems = Array.from({ length: 20 }, (_, i) => ({
    position: i,
    name: `Custom Deliverable #${i + 1}`,
    details: "Detailed custom engineering scope line item that occupies vertical space on the A4 sheet.",
    qty: 1,
    rateMinor: 250000,
    amountMinor: 250000,
  }));
  const docMulti = makeSampleDoc({ items: manyItems, stage: "FULL" });
  const pdfBufMulti = await renderInvoicePdfBuffer(docMulti);
  const statsMulti = extractPdfStats(pdfBufMulti);
  assert.ok(statsMulti.pageCount >= 2, `20-item invoice should span multiple pages (got ${statsMulti.pageCount})`);
  console.log(
    `  [PASS] Criterion 6: A4 PDF validated (1-page size=${pdfBuf1.length}B, multi-page=${statsMulti.pageCount} pages, embedded Inter selectable text)`
  );

  // 7. Unit tests for computeInvoiceTotals: discount cap, tax %, odd-total 50/50 split
  const cappedTotals = computeInvoiceTotals({
    items: [{ name: "Test", details: "", qty: 2, rateMinor: 500 }],
    discountMinor: 999999,
    taxPercent: 10,
    stage: "FULL",
  });
  assert.equal(cappedTotals.subtotalMinor, 1000);
  assert.equal(cappedTotals.discountMinor, 1000, "Discount must cap at subtotal");
  assert.equal(cappedTotals.totalMinor, 0);

  const taxedTotals = computeInvoiceTotals({
    items: [{ name: "Service", details: "", qty: 1, rateMinor: 10000 }],
    discountMinor: 2000,
    taxPercent: 15,
    stage: "FULL",
  });
  assert.equal(taxedTotals.taxableMinor, 8000);
  assert.equal(taxedTotals.taxMinor, 1200);
  assert.equal(taxedTotals.totalMinor, 9200);

  const oddDeposit = computeInvoiceTotals({
    items: [{ name: "Odd Item", details: "", qty: 1, rateMinor: 101 }],
    stage: "DEPOSIT",
  });
  const oddFinal = computeInvoiceTotals({
    items: [{ name: "Odd Item", details: "", qty: 1, rateMinor: 101 }],
    stage: "FINAL",
    parentDepositMinor: oddDeposit.amountDueMinor,
  });
  assert.equal(oddDeposit.amountDueMinor, 50, "Odd deposit rounds down");
  assert.equal(oddFinal.amountDueMinor, 51, "Odd final receives remainder");
  assert.equal(
    oddDeposit.amountDueMinor + oddFinal.amountDueMinor,
    101,
    "Deposit + Final must equal odd total exactly"
  );
  assert.equal(INVOICE_REGIONS.US.spelling, "US");
  assert.equal(INVOICE_REGIONS.AU.spelling, "UK");
  console.log("  [PASS] Criterion 7: Totals math (discount cap, tax, odd 50/51 split = 101)");

  console.log("All 7 Section 10 invoice acceptance criteria PASSED.");
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("[verify-invoices FAILED]", err);
    process.exit(1);
  });