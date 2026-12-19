import { eq } from "drizzle-orm";
import {
  DEFAULT_INVOICE_NOTES,
  DEFAULT_INVOICE_WHATSAPP,
  INVOICE_REGIONS,
  type InvoiceRegionCode,
} from "@/config/invoice-regions";
import { getDb, schema } from "@/lib/db";
import type { InvoicePackagePreset } from "@/config/invoice-regions";
import { previewNextInvoiceNumber } from "@/lib/invoices/numbering";
import {
  resolvePackageDefinitions,
  sanitizeRegionalPricingConfig,
} from "@/lib/regional-pricing";

export interface InvoiceSettingsData {
  paymentDetailsByRegion: Record<InvoiceRegionCode, string>;
  defaultNotes: string;
  defaultDueDays: number;
  fromWhatsapp: string;
}

const SETTINGS_KEY = "invoicing_config";

export function getDefaultInvoiceSettings(): InvoiceSettingsData {
  return {
    paymentDetailsByRegion: {
      LK: INVOICE_REGIONS.LK.defaultPaymentTemplate,
      US: INVOICE_REGIONS.US.defaultPaymentTemplate,
      UK: INVOICE_REGIONS.UK.defaultPaymentTemplate,
      AU: INVOICE_REGIONS.AU.defaultPaymentTemplate,
    },
    defaultNotes: DEFAULT_INVOICE_NOTES,
    defaultDueDays: 7,
    fromWhatsapp: DEFAULT_INVOICE_WHATSAPP,
  };
}

export function sanitizeInvoiceSettings(raw: unknown): InvoiceSettingsData {
  const defaults = getDefaultInvoiceSettings();
  if (!raw || typeof raw !== "object") return defaults;
  const obj = raw as Record<string, unknown>;
  const payRaw = (obj.paymentDetailsByRegion || {}) as Record<string, unknown>;

  return {
    paymentDetailsByRegion: {
      LK:
        typeof payRaw.LK === "string"
          ? payRaw.LK
          : defaults.paymentDetailsByRegion.LK,
      US:
        typeof payRaw.US === "string"
          ? payRaw.US
          : defaults.paymentDetailsByRegion.US,
      UK:
        typeof payRaw.UK === "string"
          ? payRaw.UK
          : defaults.paymentDetailsByRegion.UK,
      AU:
        typeof payRaw.AU === "string"
          ? payRaw.AU
          : defaults.paymentDetailsByRegion.AU,
    },
    defaultNotes:
      typeof obj.defaultNotes === "string" && obj.defaultNotes.trim()
        ? obj.defaultNotes
        : defaults.defaultNotes,
    defaultDueDays:
      typeof obj.defaultDueDays === "number" &&
      Number.isInteger(obj.defaultDueDays) &&
      obj.defaultDueDays >= 0 &&
      obj.defaultDueDays <= 90
        ? obj.defaultDueDays
        : defaults.defaultDueDays,
    fromWhatsapp:
      typeof obj.fromWhatsapp === "string" && obj.fromWhatsapp.trim()
        ? obj.fromWhatsapp.trim()
        : defaults.fromWhatsapp,
  };
}

export async function getInvoiceSettings(): Promise<
  InvoiceSettingsData & { nextNumberPreview: string }
> {
  const db = getDb();
  const [rows, nextNumberPreview] = await Promise.all([
    db
      .select()
      .from(schema.invoiceSettings)
      .where(eq(schema.invoiceSettings.key, SETTINGS_KEY))
      .limit(1),
    previewNextInvoiceNumber().catch(() => `JD-${new Date().getFullYear()}-001`),
  ]);

  const sanitized = sanitizeInvoiceSettings(rows[0]?.valueJson);
  return { ...sanitized, nextNumberPreview };
}

export async function saveInvoiceSettings(
  input: Partial<InvoiceSettingsData>
): Promise<InvoiceSettingsData> {
  const current = await getInvoiceSettings();
  const merged = sanitizeInvoiceSettings({
    ...current,
    ...input,
    paymentDetailsByRegion: {
      ...current.paymentDetailsByRegion,
      ...(input.paymentDetailsByRegion || {}),
    },
  });

  const db = getDb();
  await db
    .insert(schema.invoiceSettings)
    .values({
      key: SETTINGS_KEY,
      valueJson: merged as unknown as Record<string, unknown>,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: schema.invoiceSettings.key,
      set: {
        valueJson: merged as unknown as Record<string, unknown>,
        updatedAt: new Date(),
      },
    });

  return merged;
}


export async function getDynamicInvoicePackagePresets(): Promise<
  InvoicePackagePreset[]
> {
  const db = getDb();
  const rows = await db
    .select({ regionalPricingJson: schema.siteSettings.regionalPricingJson })
    .from(schema.siteSettings)
    .where(eq(schema.siteSettings.id, "default"))
    .limit(1);

  const pricing = sanitizeRegionalPricingConfig(rows[0]?.regionalPricingJson);
  const packages = resolvePackageDefinitions(pricing);

  return packages.map((pkg) => {
    const map = pricing.packages[pkg.key];
    return {
      id: pkg.key,
      name: pkg.name,
      details: pkg.tagline,
      ratesMinor: {
        LK: typeof map?.LK === "number" ? Math.round(map.LK * 100) : null,
        US: typeof map?.US === "number" ? Math.round(map.US * 100) : null,
        UK: typeof map?.GB === "number" ? Math.round(map.GB * 100) : null,
        AU: typeof map?.AU === "number" ? Math.round(map.AU * 100) : null,
      },
    };
  });
}