// ---------------------------------------------------------------------------
// Regional Pricing System (Public Display Only — Fixed Owner-Controlled Prices)
// NEVER converts currencies automatically. Blank/missing values render "Request a quote".
// ---------------------------------------------------------------------------

export type MarketCode = "LK" | "AU" | "US" | "GB";

export interface MarketMeta {
  code: MarketCode;
  name: string;
  currency: "LKR" | "AUD" | "USD" | "GBP";
  locale: string;
  label: string;
}

export const SUPPORTED_MARKETS: Record<MarketCode, MarketMeta> = {
  LK: {
    code: "LK",
    name: "Sri Lanka",
    currency: "LKR",
    locale: "en-LK",
    label: "Sri Lanka (LKR)",
  },
  AU: {
    code: "AU",
    name: "Australia",
    currency: "AUD",
    locale: "en-AU",
    label: "Australia (AUD)",
  },
  US: {
    code: "US",
    name: "United States",
    currency: "USD",
    locale: "en-US",
    label: "United States (USD)",
  },
  GB: {
    code: "GB",
    name: "United Kingdom",
    currency: "GBP",
    locale: "en-GB",
    label: "United Kingdom (GBP)",
  },
};

export const MARKET_LIST: MarketMeta[] = [
  SUPPORTED_MARKETS.LK,
  SUPPORTED_MARKETS.AU,
  SUPPORTED_MARKETS.US,
  SUPPORTED_MARKETS.GB,
];

export type PackageTierKey = "single_page" | "business_website" | "premium_website" | "custom_system";

export interface RegionalPackagePriceMap {
  LK: number | null;
  AU: number | null;
  US: number | null;
  GB: number | null;
}

export interface RegionalPricingConfig {
  packages: Record<PackageTierKey, RegionalPackagePriceMap>;
  hostingNote?: string;
  maintenanceNote?: string;
  updatedAt?: string;
}

export interface PackageDefinition {
  key: PackageTierKey;
  name: string;
  badge?: string;
  tagline: string;
  bestFor: string;
  includedRevisions: string;
  estimatedTimeline: string;
  features: string[];
  exclusions: string[];
  alwaysCustomQuote?: boolean;
}

export const DEFAULT_REGIONAL_PRICING: RegionalPricingConfig = {
  packages: {
    single_page: { LK: null, AU: null, US: null, GB: null },
    business_website: { LK: null, AU: null, US: null, GB: null },
    premium_website: { LK: null, AU: null, US: null, GB: null },
    custom_system: { LK: null, AU: null, US: null, GB: null },
  },
  hostingNote:
    "Domain registration, cloud hosting, business email, and third-party API subscriptions are itemized separately before you commit.",
  maintenanceNote:
    "Optional monthly or annual hosting & maintenance plans are quoted separately after launch; 30 calendar days of free post-launch bug fixes and minor text tweaks are included.",
};

export const PACKAGE_DEFINITIONS: PackageDefinition[] = [
  {
    key: "single_page",
    name: "Single Page",
    tagline: "Focused mobile-first landing page for clear services and direct enquiries.",
    bestFor: "Solo professionals, local businesses, and new ventures needing a credible online presence.",
    includedRevisions: "1 included revision round",
    estimatedTimeline: "Estimated 1 to 2 weeks",
    features: [
      "Custom responsive single-page layout designed around your brand",
      "Services overview, photo gallery, hours, and Google Maps link",
      "Direct WhatsApp button, click-to-call, email, and structured enquiry form",
      "Foundational on-page SEO metadata and mobile performance tuning",
      "30-day after-launch warranty for agreed-scope bug fixes and minor copy tweaks",
    ],
    exclusions: [
      "Does not include an admin CMS dashboard, custom booking engine, or source-code handover unless expressly agreed in writing.",
    ],
  },
  {
    key: "business_website",
    name: "Business Website",
    badge: "Most popular",
    tagline: "Multi-section or multi-page website built to convert visitors into qualified enquiries.",
    bestFor: "Salons, spas, restaurants, tour operators, clinics, and growing service businesses.",
    includedRevisions: "2 included revision rounds",
    estimatedTimeline: "Estimated 2 to 4 weeks",
    features: [
      "Multi-page structure for Home, Services/Menu, Gallery, About, and Contact",
      "Clear service or package presentation with structured lead capture",
      "Direct WhatsApp and email enquiry routing with confirmation notifications",
      "Private staging preview link for consolidated review before launch",
      "30-day after-launch warranty for agreed-scope bug fixes and minor copy tweaks",
    ],
    exclusions: [
      "Custom booking/CRM/admin modules and third-party API fees are scoped separately if needed; source-code handover is not included by default.",
    ],
  },
  {
    key: "premium_website",
    name: "Premium Website",
    tagline: "Expanded multi-page website with self-managed content controls or booking workflows.",
    bestFor: "Established businesses wanting dedicated service pages, enquiry tracking, or content management.",
    includedRevisions: "3 included revision rounds",
    estimatedTimeline: "Estimated 3 to 6 weeks",
    features: [
      "Expanded custom page architecture tailored to your services and markets",
      "Optional content management dashboard or online booking/intake workflow as scoped",
      "Structured SEO metadata, sitemap setup, and accessibility-tested navigation",
      "Consolidated private staging review and launch handover documentation",
      "30-day after-launch warranty for agreed-scope bug fixes and minor copy tweaks",
    ],
    exclusions: [
      "Complex ERP, multi-branch inventory, or custom accounting modules belong to Custom / Full System; source-code handover requires express prior agreement.",
    ],
  },
  {
    key: "custom_system",
    name: "Custom / Full System",
    tagline: "Tailored business software: booking platforms, CRM, POS/inventory, or operational dashboards.",
    bestFor: "Organizations needing bespoke workflows, staff roles, billing, inventory, or multi-branch software.",
    includedRevisions: "Revision rounds defined in written agreement",
    estimatedTimeline: "Scoped after discovery & technical specification",
    alwaysCustomQuote: true,
    features: [
      "Custom database design, role-based admin dashboards, and tailored business workflows",
      "Enquiry/booking systems, CRM, POS/inventory, reporting, or client portals as agreed",
      "Milestone-based written proposal with clear deliverables and acceptance criteria",
      "Handover guidance, documentation, and 30-day after-launch warranty for agreed scope",
    ],
    exclusions: [
      "Every module, third-party integration, hosting tier, and optional repository handover is explicitly priced in the written proposal.",
    ],
  },
];

export function normalizeMarketCode(raw: string | null | undefined): MarketCode | null {
  if (!raw) return null;
  const upper = raw.trim().toUpperCase();
  if (upper === "LK" || upper === "AU" || upper === "US" || upper === "GB") {
    return upper;
  }
  return null;
}

export function sanitizeRegionalPricingConfig(
  raw: unknown
): RegionalPricingConfig {
  const base: RegionalPricingConfig = {
    packages: {
      single_page: { ...DEFAULT_REGIONAL_PRICING.packages.single_page },
      business_website: { ...DEFAULT_REGIONAL_PRICING.packages.business_website },
      premium_website: { ...DEFAULT_REGIONAL_PRICING.packages.premium_website },
      custom_system: { ...DEFAULT_REGIONAL_PRICING.packages.custom_system },
    },
    hostingNote: DEFAULT_REGIONAL_PRICING.hostingNote,
    maintenanceNote: DEFAULT_REGIONAL_PRICING.maintenanceNote,
  };

  if (!raw || typeof raw !== "object") return base;
  const obj = raw as Record<string, unknown>;
  const pkgs = obj.packages as Record<string, Record<string, unknown>> | undefined;

  if (pkgs && typeof pkgs === "object") {
    for (const tier of ["single_page", "business_website", "premium_website", "custom_system"] as PackageTierKey[]) {
      const tierRow = pkgs[tier];
      if (!tierRow || typeof tierRow !== "object") continue;
      for (const m of ["LK", "AU", "US", "GB"] as MarketCode[]) {
        const val = tierRow[m];
        if (typeof val === "number" && Number.isFinite(val) && val > 0) {
          base.packages[tier][m] = Math.round(val);
        } else if (typeof val === "string" && val.trim() !== "") {
          const parsed = Number(val.replace(/,/g, ""));
          base.packages[tier][m] = Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : null;
        } else {
          base.packages[tier][m] = null;
        }
      }
    }
  }

  if (typeof obj.hostingNote === "string" && obj.hostingNote.trim()) {
    base.hostingNote = obj.hostingNote.trim();
  }
  if (typeof obj.maintenanceNote === "string" && obj.maintenanceNote.trim()) {
    base.maintenanceNote = obj.maintenanceNote.trim();
  }
  if (typeof obj.updatedAt === "string") {
    base.updatedAt = obj.updatedAt;
  }

  return base;
}

/**
 * Formats an explicit owner-approved market price with explicit ISO currency code
 * so symbols like "$" are never ambiguous across AUD and USD.
 * Returns null if no approved price is configured for that market.
 */
export function formatRegionalPrice(
  amount: number | null | undefined,
  market: MarketCode | null
): string | null {
  if (!market || typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return null;
  }
  const meta = SUPPORTED_MARKETS[market];
  const formattedNumber = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${meta.currency} ${formattedNumber}`;
}

/**
 * Confirmed Cancellation & Refund Formula (JaniduDev Studio Policy):
 *   earned = clamp(evidencedCompletedWorkValue, 0, totalProjectFee)
 *   refundAmount = max(0, paidDevelopmentFee - earned)
 *   additionalDevelopmentChargeDue = 0 (ordinary client-initiated cancellation never bills extra)
 */
export function calculateCancellationRefund(params: {
  totalProjectFee: number;
  paidDevelopmentFee: number;
  evidencedCompletedWorkValue: number;
}): {
  earnedDevelopmentFee: number;
  refundAmount: number;
  additionalDevelopmentChargeDue: number;
} {
  const total = Math.max(0, params.totalProjectFee);
  const paid = Math.max(0, params.paidDevelopmentFee);
  const earned = Math.min(total, Math.max(0, params.evidencedCompletedWorkValue));
  const refundAmount = Math.max(0, paid - earned);
  return {
    earnedDevelopmentFee: earned,
    refundAmount,
    additionalDevelopmentChargeDue: 0,
  };
}
