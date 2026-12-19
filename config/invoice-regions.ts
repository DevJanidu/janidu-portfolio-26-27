export type InvoiceRegionCode = "LK" | "US" | "UK" | "AU";
export type InvoiceCurrencyCode = "LKR" | "USD" | "GBP" | "AUD";
export type InvoiceStage = "FULL" | "DEPOSIT" | "FINAL";
export type InvoiceStatus = "DRAFT" | "SENT" | "PAID" | "VOID";

export interface InvoiceRegionMeta {
  code: InvoiceRegionCode;
  label: string;
  countryName: string;
  currency: InvoiceCurrencyCode;
  prefix: string;
  currencyFooterName: string;
  locale: "en-US" | "en-GB";
  spelling: "US" | "UK";
  defaultPaymentTemplate: string;
}

export const INVOICE_REGIONS: Record<InvoiceRegionCode, InvoiceRegionMeta> = {
  LK: {
    code: "LK",
    label: "Sri Lanka",
    countryName: "Sri Lanka",
    currency: "LKR",
    prefix: "LKR ",
    currencyFooterName: "Sri Lankan rupees (LKR)",
    locale: "en-GB",
    spelling: "UK",
    defaultPaymentTemplate: [
      "Bank: ",
      "Account name: ",
      "Account number: ",
      "Branch: ",
      "Reference: invoice number",
    ].join("\n"),
  },
  US: {
    code: "US",
    label: "USA",
    countryName: "United States",
    currency: "USD",
    prefix: "US$",
    currencyFooterName: "US dollars (USD)",
    locale: "en-US",
    spelling: "US",
    defaultPaymentTemplate: [
      "Pay by: Wise / Payoneer / PayPal",
      "Account name: ",
      "Account or email: ",
      "Reference: invoice number",
    ].join("\n"),
  },
  UK: {
    code: "UK",
    label: "UK",
    countryName: "United Kingdom",
    currency: "GBP",
    prefix: "£",
    currencyFooterName: "British pounds (GBP)",
    locale: "en-GB",
    spelling: "UK",
    defaultPaymentTemplate: [
      "Pay by: Wise / Payoneer / PayPal",
      "Account name: ",
      "Sort code / account or email: ",
      "Reference: invoice number",
    ].join("\n"),
  },
  AU: {
    code: "AU",
    label: "Australia",
    countryName: "Australia",
    currency: "AUD",
    prefix: "A$",
    currencyFooterName: "Australian dollars (AUD)",
    locale: "en-GB",
    spelling: "UK",
    defaultPaymentTemplate: [
      "Pay by: Wise / Payoneer / PayPal",
      "Account name: ",
      "BSB / account or email: ",
      "Reference: invoice number",
    ].join("\n"),
  },
};

export const INVOICE_REGION_LIST: InvoiceRegionMeta[] = [
  INVOICE_REGIONS.LK,
  INVOICE_REGIONS.US,
  INVOICE_REGIONS.UK,
  INVOICE_REGIONS.AU,
];

export interface InvoicePackagePreset {
  id: string;
  name: string;
  details: string;
  /** Rate per unit stored in integer minor units (cents/paisa). Null = not configured for that region. */
  ratesMinor: Record<InvoiceRegionCode, number | null>;
}

export const INVOICE_PACKAGE_PRESETS: InvoicePackagePreset[] = [];

export function getPresetsForRegion(
  region: InvoiceRegionCode,
  presets: InvoicePackagePreset[] = INVOICE_PACKAGE_PRESETS
): Array<{
  id: string;
  name: string;
  details: string;
  rateMinor: number;
}> {
  return presets.flatMap((preset) => {
    const rate = preset.ratesMinor[region];
    if (typeof rate !== "number") return [];
    return [
      {
        id: preset.id,
        name: preset.name,
        details: preset.details,
        rateMinor: rate,
      },
    ];
  });
}

export const DEFAULT_INVOICE_NOTES =
  "50% deposit is due to start the project. The remaining 50% is due before launch.\nA receipt is issued for each payment. Domain, hosting and third-party fees are not included unless listed above.";

export const DEFAULT_INVOICE_WHATSAPP = "+94 71 463 8030";

export function normalizeInvoiceRegion(raw?: string | null): InvoiceRegionCode {
  const upper = (raw || "").trim().toUpperCase();
  if (upper === "LK" || upper === "SRI LANKA") return "LK";
  if (upper === "US" || upper === "USA" || upper === "UNITED STATES") return "US";
  if (upper === "UK" || upper === "GB" || upper === "UNITED KINGDOM") return "UK";
  if (upper === "AU" || upper === "AUSTRALIA") return "AU";
  return "LK";
}

export function regionCopyText(region: InvoiceRegionCode) {
  const isUs = INVOICE_REGIONS[region].spelling === "US";
  return {
    inquiryWord: isUs ? "inquiry" : "enquiry",
    itemizedWord: isUs ? "itemized" : "itemised",
    finalizedWord: isUs ? "finalized" : "finalised",
  };
}
