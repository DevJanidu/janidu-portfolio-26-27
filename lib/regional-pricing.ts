// ---------------------------------------------------------------------------
// Regional Pricing System (Public Display Only: DB-Seeded Owner-Controlled Prices)
// NEVER hardcodes prices in runtime code and NEVER converts currencies automatically.
// Blank/missing values render "Request a quote".
// ---------------------------------------------------------------------------

export type MarketCode = "LK" | "AU" | "US" | "GB";

export interface MarketMeta {
  code: MarketCode;
  name: string;
  currency: "LKR" | "AUD" | "USD" | "GBP";
  currencyDisplayPrefix: string;
  currencyFullName: string;
  locale: string;
  label: string;
}

export const SUPPORTED_MARKETS: Record<MarketCode, MarketMeta> = {
  LK: {
    code: "LK",
    name: "Sri Lanka",
    currency: "LKR",
    currencyDisplayPrefix: "LKR ",
    currencyFullName: "Sri Lankan Rupees (LKR)",
    locale: "en-LK",
    label: "Sri Lanka (LKR)",
  },
  AU: {
    code: "AU",
    name: "Australia",
    currency: "AUD",
    currencyDisplayPrefix: "A$",
    currencyFullName: "Australian dollars (AUD)",
    locale: "en-AU",
    label: "Australia (AUD)",
  },
  US: {
    code: "US",
    name: "United States",
    currency: "USD",
    currencyDisplayPrefix: "US$",
    currencyFullName: "US dollars (USD)",
    locale: "en-US",
    label: "United States (USD)",
  },
  GB: {
    code: "GB",
    name: "United Kingdom",
    currency: "GBP",
    currencyDisplayPrefix: "£",
    currencyFullName: "British pounds (GBP)",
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

export type PackageTierKey =
  | "single_page"
  | "business_website"
  | "premium_website"
  | "custom_system";

export interface RegionalPackagePriceMap {
  LK: number | null;
  AU: number | null;
  US: number | null;
  GB: number | null;
}

export interface ComparisonMatrixRow {
  label: string;
  values: Record<PackageTierKey, string>;
}

export interface PackageDiscountOffer {
  enabled: boolean;
  originalPrice: number | null;
  discountPercent?: number | null;
  label?: string;
}

export interface ComputedDiscountDetails {
  hasDiscount: boolean;
  originalPrice: number | null;
  savingsAmount: number | null;
  discountPercent: number | null;
  label: string | null;
}

export interface PackageDefinition {
  key: PackageTierKey;
  code: string;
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

export interface RegionalPricingConfig {
  packages: Record<PackageTierKey, RegionalPackagePriceMap>;
  startingFromMarkets?: Partial<Record<PackageTierKey, MarketCode[]>>;
  packageOverrides?: Partial<Record<PackageTierKey, Partial<PackageDefinition>>>;
  packageDiscounts?: Partial<Record<PackageTierKey, Partial<Record<MarketCode, PackageDiscountOffer>>>>;
  comparisonRows?: ComparisonMatrixRow[];
  hostingNote?: string;
  maintenanceNote?: string;
  updatedAt?: string;
}

export const DEFAULT_REGIONAL_PRICING: RegionalPricingConfig = {
  packages: {
    single_page: { LK: null, AU: null, US: null, GB: null },
    business_website: { LK: null, AU: null, US: null, GB: null },
    premium_website: { LK: null, AU: null, US: null, GB: null },
    custom_system: { LK: null, AU: null, US: null, GB: null },
  },
  hostingNote:
    "Domain registration, hosting and third-party fees are separate, and confirmed before you commit. Maintenance, new features, extra languages and payment integrations are quoted separately.",
  maintenanceNote:
    "50% deposit is due to start after quote approval, and 50% balance is due before launch.",
};

export const PACKAGE_DEFINITIONS: PackageDefinition[] = [
  {
    key: "single_page",
    code: "01 / PRESENCE",
    name: "Single Page Website",
    tagline:
      "One mobile-friendly page for a clear introduction to your business. Customers contact you directly by WhatsApp, phone or email.",
    bestFor: "A clear introduction and direct contact",
    includedRevisions: "1 revision round",
    estimatedTimeline: "One-time fee",
    features: [
      "WhatsApp chat button: Opens WhatsApp with a ready-made message",
      "Click-to-call & email: One tap to call or email you from a phone",
      "Google Maps & directions: Your location with a 'Get directions' button",
      "Service & price list: A clear menu of your services with prices",
      "Show your work: Photos, reviews, FAQs and social media links",
      "Search & launch: Basic SEO, HTTPS and one revision round",
    ],
    exclusions: [
      "Not included: website enquiry form, enquiry storage or admin dashboard.",
    ],
  },
  {
    key: "business_website",
    code: "02 / ENQUIRIES",
    name: "Business Website",
    tagline:
      "Let customers send their details through the website. View new, in-progress and closed requests in your private dashboard.",
    bestFor: "Collecting customer requests online",
    includedRevisions: "2 revision rounds",
    estimatedTimeline: "Up to 20 pages",
    features: [
      "Up to 20 pages: Five main pages plus up to 15 service or offering pages",
      "Enquiry form: Collect contact details and service-specific information",
      "Private enquiry dashboard: View new, in-progress and closed requests",
      "Search and speed: Page titles, descriptions, sitemap and image optimisation",
      "Launch scope: Two revision rounds and a reusable service-page layout",
    ],
    exclusions: [
      "Not included: content editing, enquiry emails, booking calendar or customer management.",
    ],
  },
  {
    key: "premium_website",
    code: "03 / CONTENT CONTROL",
    name: "Premium Website",
    badge: "Best value",
    tagline:
      "Manage content and enquiries in one dashboard, and update services, prices and FAQs yourself.",
    bestFor: "Updating services and prices yourself",
    includedRevisions: "3 revision rounds",
    estimatedTimeline: "Up to 48 pages",
    features: [
      "Up to 48 pages: Eight main pages plus up to 40 service or offering pages",
      "Enquiry emails: Confirm receipt to the customer and notify the owner",
      "Content and discovery: Service filters where relevant, articles and content editing",
      "Analytics & revisions: See how visitors find you, plus three revision rounds",
      "SEO + AEO + GEO: Google Search, Google AI answers, and ChatGPT & Gemini discovery",
    ],
    exclusions: [
      "Not included: booking calendar, separate customer records, finance tools or online payments.",
    ],
  },
  {
    key: "custom_system",
    code: "04 / BUSINESS OPERATIONS",
    name: "Website + Management System",
    tagline:
      "A custom website and private workspace. Features, fee and schedule are agreed before we start.",
    bestFor: "Bookings, customers and payments in one place",
    includedRevisions: "Agreed in quote",
    estimatedTimeline: "Scope agreed first",
    alwaysCustomQuote: true,
    features: [
      "Bookings and calendar: Confirm and reschedule bookings, track availability and assign staff",
      "Customers and quotes: Manage customer records, quotations and follow-ups",
      "Payments and reports: Track deposits, balances, income and expenses",
      "Full website controls: Manage website content and photos with agreed staff access",
    ],
    exclusions: [
      "By agreement: online payments, automated reminders, integrations and reporting.",
    ],
  },
];

export function resolvePackageDefinitions(
  config?: RegionalPricingConfig | null
): PackageDefinition[] {
  const overrides = config?.packageOverrides;
  return PACKAGE_DEFINITIONS.map((base) => {
    const ov = overrides?.[base.key];
    if (!ov) return base;
    return {
      ...base,
      ...ov,
      key: base.key,
      features: Array.isArray(ov.features) && ov.features.length > 0 ? ov.features : base.features,
      exclusions:
        Array.isArray(ov.exclusions) && ov.exclusions.length > 0
          ? ov.exclusions
          : base.exclusions,
    };
  });
}

export function normalizeMarketCode(
  raw: string | null | undefined
): MarketCode | null {
  if (!raw) return null;
  const upper = raw.trim().toUpperCase();
  if (upper === "LK" || upper === "AU" || upper === "US" || upper === "GB") {
    return upper;
  }
  return null;
}

function sanitizeStartingFromMap(
  raw: unknown
): Partial<Record<PackageTierKey, MarketCode[]>> | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as Record<string, unknown>;
  const out: Partial<Record<PackageTierKey, MarketCode[]>> = {};
  for (const tier of [
    "single_page",
    "business_website",
    "premium_website",
    "custom_system",
  ] as PackageTierKey[]) {
    if (!Array.isArray(obj[tier])) continue;
    out[tier] = (obj[tier] as unknown[])
      .map((v) => normalizeMarketCode(String(v)))
      .filter((v): v is MarketCode => v !== null);
  }
  return out;
}

function sanitizePackageOverrides(
  raw: unknown
): RegionalPricingConfig["packageOverrides"] {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as Record<string, unknown>;
  const out: RegionalPricingConfig["packageOverrides"] = {};
  for (const tier of [
    "single_page",
    "business_website",
    "premium_website",
    "custom_system",
  ] as PackageTierKey[]) {
    const entry = obj[tier];
    if (!entry || typeof entry !== "object") continue;
    const e = entry as Record<string, unknown>;
    const clean: Partial<PackageDefinition> = {};
    if (typeof e.code === "string" && e.code.trim()) clean.code = e.code.trim();
    if (typeof e.name === "string" && e.name.trim()) clean.name = e.name.trim();
    if (typeof e.badge === "string") clean.badge = e.badge.trim() || undefined;
    if (typeof e.tagline === "string" && e.tagline.trim())
      clean.tagline = e.tagline.trim();
    if (typeof e.bestFor === "string" && e.bestFor.trim())
      clean.bestFor = e.bestFor.trim();
    if (typeof e.includedRevisions === "string" && e.includedRevisions.trim())
      clean.includedRevisions = e.includedRevisions.trim();
    if (typeof e.estimatedTimeline === "string" && e.estimatedTimeline.trim())
      clean.estimatedTimeline = e.estimatedTimeline.trim();
    if (Array.isArray(e.features)) {
      clean.features = e.features.map(String).map((s) => s.trim()).filter(Boolean);
    }
    if (Array.isArray(e.exclusions)) {
      clean.exclusions = e.exclusions
        .map(String)
        .map((s) => s.trim())
        .filter(Boolean);
    }
    if (typeof e.alwaysCustomQuote === "boolean") {
      clean.alwaysCustomQuote = e.alwaysCustomQuote;
    }
    out[tier] = clean;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function sanitizePackageDiscounts(
  raw: unknown
): RegionalPricingConfig["packageDiscounts"] {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as Record<string, unknown>;
  const out: NonNullable<RegionalPricingConfig["packageDiscounts"]> = {};
  for (const tier of [
    "single_page",
    "business_website",
    "premium_website",
    "custom_system",
  ] as PackageTierKey[]) {
    const tierObj = obj[tier];
    if (!tierObj || typeof tierObj !== "object") continue;
    const tRec = tierObj as Record<string, unknown>;
    const marketMap: Partial<Record<MarketCode, PackageDiscountOffer>> = {};
    for (const m of ["LK", "AU", "US", "GB"] as MarketCode[]) {
      const entry = tRec[m];
      if (!entry || typeof entry !== "object") continue;
      const e = entry as Record<string, unknown>;
      const enabled = Boolean(e.enabled);
      let originalPrice: number | null = null;
      if (typeof e.originalPrice === "number" && Number.isFinite(e.originalPrice) && e.originalPrice > 0) {
        originalPrice = Math.round(e.originalPrice);
      } else if (typeof e.originalPrice === "string" && e.originalPrice.trim() !== "") {
        const parsed = Number(e.originalPrice.replace(/,/g, ""));
        if (Number.isFinite(parsed) && parsed > 0) originalPrice = Math.round(parsed);
      }
      let discountPercent: number | null = null;
      if (typeof e.discountPercent === "number" && Number.isFinite(e.discountPercent) && e.discountPercent > 0 && e.discountPercent < 100) {
        discountPercent = Math.round(e.discountPercent);
      } else if (typeof e.discountPercent === "string" && e.discountPercent.trim() !== "") {
        const parsed = Number(e.discountPercent.replace(/[^0-9.]/g, ""));
        if (Number.isFinite(parsed) && parsed > 0 && parsed < 100) discountPercent = Math.round(parsed);
      }
      const label = typeof e.label === "string" && e.label.trim() ? e.label.trim().slice(0, 48) : undefined;
      if (enabled || originalPrice !== null || discountPercent !== null || label) {
        marketMap[m] = {
          enabled,
          originalPrice,
          ...(discountPercent !== null ? { discountPercent } : {}),
          ...(label ? { label } : {}),
        };
      }
    }
    if (Object.keys(marketMap).length > 0) {
      out[tier] = marketMap;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export function computeDiscountDetails(params: {
  currentPrice: number | null;
  discount?: PackageDiscountOffer | null;
}): ComputedDiscountDetails {
  const d = params.discount;
  const current = params.currentPrice;
  if (!d || !d.enabled) {
    return {
      hasDiscount: false,
      originalPrice: null,
      savingsAmount: null,
      discountPercent: null,
      label: null,
    };
  }

  const orig = typeof d.originalPrice === "number" && Number.isFinite(d.originalPrice) && d.originalPrice > 0
    ? Math.round(d.originalPrice)
    : null;

  if (typeof current === "number" && Number.isFinite(current) && current > 0 && orig && orig > current) {
    const savingsAmount = orig - current;
    const autoPct = Math.max(1, Math.min(99, Math.round((savingsAmount / orig) * 100)));
    const pct =
      typeof d.discountPercent === "number" && d.discountPercent > 0 && d.discountPercent < 100
        ? Math.round(d.discountPercent)
        : autoPct;
    return {
      hasDiscount: true,
      originalPrice: orig,
      savingsAmount,
      discountPercent: pct,
      label: d.label?.trim() || `${pct}% OFF`,
    };
  }

  if (typeof d.discountPercent === "number" && d.discountPercent > 0 && d.discountPercent < 100) {
    const pct = Math.round(d.discountPercent);
    return {
      hasDiscount: true,
      originalPrice: null,
      savingsAmount: null,
      discountPercent: pct,
      label: d.label?.trim() || `${pct}% OFF`,
    };
  }

  if (d.label?.trim()) {
    return {
      hasDiscount: true,
      originalPrice: null,
      savingsAmount: null,
      discountPercent: null,
      label: d.label.trim(),
    };
  }

  return {
    hasDiscount: false,
    originalPrice: null,
    savingsAmount: null,
    discountPercent: null,
    label: null,
  };
}

function sanitizeComparisonRows(raw: unknown): ComparisonMatrixRow[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const rows: ComparisonMatrixRow[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const row = r as Record<string, unknown>;
    if (typeof row.label !== "string" || !row.label.trim()) continue;
    const vals = (row.values || {}) as Record<string, unknown>;
    rows.push({
      label: row.label.trim(),
      values: {
        single_page: String(vals.single_page ?? "No"),
        business_website: String(vals.business_website ?? "No"),
        premium_website: String(vals.premium_website ?? "No"),
        custom_system: String(vals.custom_system ?? "No"),
      },
    });
  }
  return rows.length > 0 ? rows : undefined;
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
    for (const tier of [
      "single_page",
      "business_website",
      "premium_website",
      "custom_system",
    ] as PackageTierKey[]) {
      const tierRow = pkgs[tier];
      if (!tierRow || typeof tierRow !== "object") continue;
      for (const m of ["LK", "AU", "US", "GB"] as MarketCode[]) {
        const val = tierRow[m];
        if (typeof val === "number" && Number.isFinite(val) && val > 0) {
          base.packages[tier][m] = Math.round(val);
        } else if (typeof val === "string" && val.trim() !== "") {
          const parsed = Number(val.replace(/,/g, ""));
          base.packages[tier][m] =
            Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : null;
        } else {
          base.packages[tier][m] = null;
        }
      }
    }
  }

  const sf = sanitizeStartingFromMap(obj.startingFromMarkets);
  if (sf) base.startingFromMarkets = sf;

  const po = sanitizePackageOverrides(obj.packageOverrides);
  if (po) base.packageOverrides = po;

  const pd = sanitizePackageDiscounts(obj.packageDiscounts);
  if (pd) base.packageDiscounts = pd;

  const cr = sanitizeComparisonRows(obj.comparisonRows);
  if (cr) base.comparisonRows = cr;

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
  if (
    !market ||
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return null;
  }
  const meta = SUPPORTED_MARKETS[market];
  const formattedNumber = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${meta.currency} ${formattedNumber}`;
}

export function formatBrokerSymbolPrice(
  amount: number | null | undefined,
  market: MarketCode | null
): string | null {
  if (
    !market ||
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return null;
  }
  const meta = SUPPORTED_MARKETS[market];
  const formattedNumber = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${meta.currencyDisplayPrefix}${formattedNumber}`;
}

export function isMarketStartingPrice(
  config: RegionalPricingConfig | null | undefined,
  tier: PackageTierKey,
  market: MarketCode | null
): boolean {
  if (!market || !config?.startingFromMarkets) return false;
  const list = config.startingFromMarkets[tier];
  return Array.isArray(list) ? list.includes(market) : false;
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