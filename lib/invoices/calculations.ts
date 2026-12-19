import {
  INVOICE_PACKAGE_PRESETS,
  type InvoicePackagePreset,
  INVOICE_REGIONS,
  type InvoiceRegionCode,
  type InvoiceStage,
  type InvoiceStatus,
} from "@/config/invoice-regions";

export interface InvoiceLineItemInput {
  id?: string;
  position?: number;
  name: string;
  details: string;
  qty: number;
  rateMinor: number;
}

export interface ComputedInvoiceLineItem extends InvoiceLineItemInput {
  position: number;
  qty: number;
  rateMinor: number;
  amountMinor: number;
}

export interface InvoiceTotalsResult {
  items: ComputedInvoiceLineItem[];
  subtotalMinor: number;
  discountMinor: number;
  taxableMinor: number;
  taxPercent: number;
  taxMinor: number;
  totalMinor: number;
  depositShareMinor: number;
  finalShareMinor: number;
  depositReceivedMinor: number;
  amountDueMinor: number;
}

/**
 * Single source of truth for invoice/receipt calculations (used by UI preview, API, and PDF).
 * Stores and calculates monetary values strictly as integer minor units (cents/paisa).
 * On odd totals, the 50% deposit rounds DOWN and the final 50% takes the remainder
 * so deposit + final === total exactly.
 */
export function computeInvoiceTotals(params: {
  items: InvoiceLineItemInput[];
  discountMinor?: number;
  taxPercent?: number;
  stage: InvoiceStage;
  parentDepositMinor?: number | null;
}): InvoiceTotalsResult {
  const computedItems: ComputedInvoiceLineItem[] = params.items.map((it, idx) => {
    const qty = Number.isFinite(Number(it.qty)) && Number(it.qty) > 0 ? Number(it.qty) : 0;
    const rateMinor =
      Number.isFinite(Number(it.rateMinor)) && Number(it.rateMinor) >= 0
        ? Math.round(Number(it.rateMinor))
        : 0;
    const amountMinor = Math.round(qty * rateMinor);
    return {
      ...it,
      position: idx,
      qty,
      rateMinor,
      amountMinor,
    };
  });

  const subtotalMinor = computedItems.reduce((sum, it) => sum + it.amountMinor, 0);
  const rawDiscount = Math.max(0, Math.round(Number(params.discountMinor) || 0));
  const discountMinor = Math.min(rawDiscount, subtotalMinor);
  const taxableMinor = subtotalMinor - discountMinor;

  const taxPercent = Math.min(100, Math.max(0, Number(params.taxPercent) || 0));
  const taxMinor = Math.round(taxableMinor * (taxPercent / 100));
  const totalMinor = taxableMinor + taxMinor;

  // Odd-total deterministic split: deposit rounds down, final receives remainder
  const depositShareMinor = Math.floor(totalMinor / 2);
  const finalShareMinor = totalMinor - depositShareMinor;

  let depositReceivedMinor = 0;
  let amountDueMinor = totalMinor;

  if (params.stage === "DEPOSIT") {
    amountDueMinor = depositShareMinor;
  } else if (params.stage === "FINAL") {
    depositReceivedMinor =
      typeof params.parentDepositMinor === "number" && params.parentDepositMinor >= 0
        ? Math.min(totalMinor, Math.round(params.parentDepositMinor))
        : depositShareMinor;
    amountDueMinor = Math.max(0, totalMinor - depositReceivedMinor);
  }

  return {
    items: computedItems,
    subtotalMinor,
    discountMinor,
    taxableMinor,
    taxPercent,
    taxMinor,
    totalMinor,
    depositShareMinor,
    finalShareMinor,
    depositReceivedMinor,
    amountDueMinor,
  };
}

export function formatMinorCurrency(
  amountMinor: number,
  region: InvoiceRegionCode
): string {
  const meta = INVOICE_REGIONS[region];
  const major = (Number(amountMinor) || 0) / 100;
  const formatted = major.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${meta.prefix}${formatted}`;
}

export function majorInputToMinor(raw: string | number | null | undefined): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num * 100);
}

export function minorToMajorString(minor: number): string {
  if (!minor) return "";
  const val = minor / 100;
  return Number.isInteger(val) ? String(val) : val.toFixed(2);
}

/**
 * Re-prices preset-matching items when switching a DRAFT invoice's region.
 * Custom items preserve their numeric rates and flag `hasCustomItems` so the UI warns the user.
 */
export function applyRegionSwitchToItems(
  items: InvoiceLineItemInput[],
  fromRegion: InvoiceRegionCode,
  toRegion: InvoiceRegionCode,
  presets: InvoicePackagePreset[] = INVOICE_PACKAGE_PRESETS
): {
  items: InvoiceLineItemInput[];
  hasCustomItems: boolean;
  clearedPresetCount: number;
} {
  let hasCustomItems = false;
  let clearedPresetCount = 0;

  const updated = items.map((it) => {
    const matchedPreset = presets.find(
      (p) =>
        p.name === it.name.trim() &&
        p.ratesMinor[fromRegion] !== null &&
        p.ratesMinor[fromRegion] === it.rateMinor
    );

    if (matchedPreset) {
      const nextRate = matchedPreset.ratesMinor[toRegion];
      if (nextRate === null) {
        clearedPresetCount++;
        return { ...it, rateMinor: 0 };
      }
      return { ...it, rateMinor: nextRate };
    }

    if (it.rateMinor > 0 || it.name.trim() !== "") {
      hasCustomItems = true;
    }
    return it;
  });

  return { items: updated, hasCustomItems, clearedPresetCount };
}

export function todayInColombo(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDaysYmd(ymd: string, days: number): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return ymd;
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function formatInvoiceDateDisplay(
  ymd: string | null | undefined,
  region: InvoiceRegionCode = "LK"
): string {
  if (!ymd) return "";
  const clean = ymd.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
  const [y, m, d] = clean.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString(INVOICE_REGIONS[region].locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function sanitizePdfFilename(params: {
  status: InvoiceStatus;
  number: string;
  clientBusiness?: string | null;
  clientName?: string | null;
}): string {
  const docType = params.status === "PAID" ? "Receipt" : "Invoice";
  const clientPart = (params.clientBusiness || params.clientName || "").trim();
  const raw = `${docType} ${params.number} ${clientPart}`.trim();
  const cleaned = raw.replace(/[^A-Za-z0-9 ._-]+/g, "").replace(/\s+/g, " ").trim();
  return `${cleaned || docType}.pdf`;
}

export function isInvoiceOverdue(params: {
  status: InvoiceStatus;
  dueDate: string;
  todayYmd?: string;
}): boolean {
  if (params.status !== "SENT") return false;
  const today = params.todayYmd || todayInColombo();
  return Boolean(params.dueDate && params.dueDate < today);
}

export function getStageLabel(stage: InvoiceStage): string {
  switch (stage) {
    case "DEPOSIT":
      return "50% deposit";
    case "FINAL":
      return "Final 50% before launch";
    case "FULL":
    default:
      return "Full payment";
  }
}

export function getAmountBarLabel(params: {
  status: InvoiceStatus;
  stage: InvoiceStage;
}): string {
  if (params.status === "PAID") return "Amount paid";
  if (params.stage === "DEPOSIT") return "Deposit due now (50%)";
  if (params.stage === "FINAL") return "Balance due (50%)";
  return "Amount due";
}
