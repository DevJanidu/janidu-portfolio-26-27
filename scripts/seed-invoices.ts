import { config } from "dotenv";
config({ path: ".env.local" });
import crypto from "crypto";
import { eq } from "drizzle-orm";
import { getDb, schema } from "../lib/db";
import {
  DEFAULT_INVOICE_NOTES,
  INVOICE_PACKAGE_PRESETS,
  INVOICE_REGIONS,
} from "../config/invoice-regions";
import {
  addDaysYmd,
  computeInvoiceTotals,
  todayInColombo,
} from "../lib/invoices/calculations";
import { allocateNextInvoiceNumber } from "../lib/invoices/numbering";
import { getDefaultInvoiceSettings } from "../lib/invoices/settings";

async function main() {
  const db = getDb();

  // 1. Seed default invoice settings if not yet present
  const existingSettings = await db
    .select()
    .from(schema.invoiceSettings)
    .where(eq(schema.invoiceSettings.key, "invoicing_config"))
    .limit(1);

  if (existingSettings.length === 0) {
    const defaults = getDefaultInvoiceSettings();
    await db.insert(schema.invoiceSettings).values({
      key: "invoicing_config",
      valueJson: defaults as unknown as Record<string, unknown>,
    });
    console.log("[seed-invoices] Seeded default invoicing settings.");
  }

  // 2. Seed sample client "Sarah Miller, Bloom Hair Studio"
  const sampleClientId = "cli_sample_sarah_bloom";
  const existingClient = await db
    .select()
    .from(schema.clients)
    .where(eq(schema.clients.id, sampleClientId))
    .limit(1);

  if (existingClient.length === 0) {
    await db.insert(schema.clients).values({
      id: sampleClientId,
      name: "Sarah Miller",
      businessName: "Bloom Hair Studio",
      email: "sarah@bloomhair.com",
      address: "Sample Client Address",
      country: "LK",
      status: "lead",
      privateNotes: "Sample client created by seed-invoices.ts — replace or archive anytime.",
    });
    console.log("[seed-invoices] Seeded sample client: Sarah Miller (Bloom Hair Studio).");
  }

  // 3. Seed one sample DRAFT invoice if no sample invoice exists yet
  const existingSampleInv = await db
    .select()
    .from(schema.invoices)
    .where(eq(schema.invoices.isSample, true))
    .limit(1);

  if (existingSampleInv.length === 0) {
    const { number } = await allocateNextInvoiceNumber();
    const issueDate = todayInColombo();
    const dueDate = addDaysYmd(issueDate, 7);
    const premiumPreset = INVOICE_PACKAGE_PRESETS[2];
    const items = [
      {
        name: premiumPreset.name,
        details: premiumPreset.details,
        qty: 1,
        rateMinor: premiumPreset.ratesMinor.LK || 59900_00,
      },
    ];
    const totals = computeInvoiceTotals({
      items,
      discountMinor: 0,
      taxPercent: 0,
      stage: "DEPOSIT",
    });

    const invId = crypto.randomUUID();
    await db.insert(schema.invoices).values({
      id: invId,
      number,
      clientId: sampleClientId,
      region: "LK",
      currency: "LKR",
      status: "DRAFT",
      stage: "DEPOSIT",
      proposalRef: "SAMPLE-PROP-01",
      projectName: "Salon website with online enquiries (Sample)",
      issueDate,
      dueDate,
      paymentDetailsSnapshot: INVOICE_REGIONS.LK.defaultPaymentTemplate,
      discountMinor: totals.discountMinor,
      taxPercent: "0",
      notes: DEFAULT_INVOICE_NOTES,
      subtotalMinor: totals.subtotalMinor,
      totalMinor: totals.totalMinor,
      depositReceivedMinor: totals.depositReceivedMinor,
      amountDueMinor: totals.amountDueMinor,
      isSample: true,
    });

    for (const it of totals.items) {
      await db.insert(schema.invoiceItems).values({
        id: crypto.randomUUID(),
        invoiceId: invId,
        position: it.position,
        name: it.name,
        details: it.details,
        qty: String(it.qty),
        rateMinor: it.rateMinor,
        amountMinor: it.amountMinor,
      });
    }

    await db.insert(schema.invoiceActivityLogs).values({
      id: crypto.randomUUID(),
      invoiceId: invId,
      action: "created",
      metaJson: { sample: true, number },
    });

    console.log(`[seed-invoices] Seeded sample DRAFT invoice: ${number}`);
  } else {
    console.log("[seed-invoices] Sample invoice already exists — skipped.");
  }
}

main().catch((err) => {
  console.error("[seed-invoices] Failed:", err);
  process.exit(1);
});
