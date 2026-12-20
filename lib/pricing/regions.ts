import { headers } from "next/headers";
import type { PublicService } from "@/lib/cms/queries";
import {
  computeDiscountDetails,
  isMarketStartingPrice,
  resolvePackageDefinitions,
  SUPPORTED_MARKETS,
  type MarketCode,
  type PackageDefinition,
  type PackageTierKey,
  type RegionalPricingConfig,
} from "@/lib/regional-pricing";

export type PriceRegionCode = "LK" | "AU" | "US";

export const PRICE_REGION_HEADER = "x-price-region";

/**
 * Single country -> price-region mapping table.
 * Add one line here (e.g. GB: "GB") and in SUPPORTED_MARKETS when launching a new regional currency.
 * Any country not listed here falls back to DEFAULT_PRICE_REGION ("US" / USD).
 */
export const COUNTRY_TO_PRICE_REGION: Record<string, PriceRegionCode> = {
  LK: "LK",
  AU: "AU",
  US: "US",
};

export const DEFAULT_PRICE_REGION: PriceRegionCode = "US";

export function normalizePriceRegionOverride(
  raw: string | null | undefined
): PriceRegionCode | null {
  if (!raw) return null;
  const upper = raw.trim().toUpperCase();
  if (upper === "LK" || upper === "AU" || upper === "US") {
    return upper;
  }
  return null;
}

export function extractCountryFromHeaders(h: Pick<Headers, "get">): string | null {
  const candidates = [
    h.get("x-vercel-ip-country"),
    h.get("cf-ipcountry"),
    h.get("cloudfront-viewer-country"),
  ];
  for (const val of candidates) {
    const clean = (val || "").trim().toUpperCase();
    if (clean && clean !== "XX" && clean !== "T1" && clean !== "UNKNOWN") {
      return clean.slice(0, 2);
    }
  }
  return null;
}

export function mapCountryToPriceRegion(
  countryCode: string | null | undefined
): PriceRegionCode {
  if (!countryCode) return DEFAULT_PRICE_REGION;
  const clean = countryCode.trim().toUpperCase().slice(0, 2);
  return COUNTRY_TO_PRICE_REGION[clean] ?? DEFAULT_PRICE_REGION;
}

/**
 * Resolves the visitor's region strictly from hosting geo headers,
 * allowing `?region=LK|AU|US` override ONLY when `NODE_ENV !== "production"`.
 */
export function resolvePriceRegionFromRequest(
  h: Pick<Headers, "get">,
  devQueryRegion?: string | null
): PriceRegionCode {
  if (process.env.NODE_ENV !== "production") {
    const override = normalizePriceRegionOverride(devQueryRegion);
    if (override) return override;
  }

  const forwarded = normalizePriceRegionOverride(h.get(PRICE_REGION_HEADER));
  if (forwarded) return forwarded;

  return mapCountryToPriceRegion(extractCountryFromHeaders(h));
}

/**
 * Server-side shared helper — reads the proxy-detected region header (never runs in browser).
 */
export async function getPriceRegion(
  devOverride?: string | null
): Promise<PriceRegionCode> {
  if (process.env.NODE_ENV !== "production") {
    const override = normalizePriceRegionOverride(devOverride);
    if (override) return override;
  }
  const h = await headers();
  return resolvePriceRegionFromRequest(h);
}

/**
 * Formats an integer amount using the region's exact currency symbol (`LKR 24,900`, `A$499`, `US$399`).
 */
export function formatPrice(
  region: PriceRegionCode,
  amount: number | null | undefined
): string | null {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return null;
  }
  const meta = SUPPORTED_MARKETS[region];
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${meta.currencyDisplayPrefix}${formatted}`;
}

export function formatPackagePrice(
  region: PriceRegionCode,
  amount: number | null | undefined,
  isStarting: boolean
): string | null {
  const base = formatPrice(region, amount);
  if (!base) return null;
  return isStarting ? `From ${base}` : base;
}

export function getRegionPdfFilename(region: PriceRegionCode): string {
  switch (region) {
    case "LK":
      return "JaniduDev Studio Website Packages - Sri Lanka.pdf";
    case "AU":
      return "JaniduDev Studio Website Packages - Australia.pdf";
    case "US":
    default:
      return "JaniduDev Studio Website Packages - United States.pdf";
  }
}

export function getRegionCurrencyCode(region: PriceRegionCode): MarketCode {
  return region;
}

const SERVICE_ID_TO_TIER: Record<string, PackageTierKey> = {
  svc_single_page: "single_page",
  svc_business_website: "business_website",
  svc_premium_website: "premium_website",
  svc_management_system: "custom_system",
};

export interface ResolvedDiscountOfferFields {
  hasDiscount: boolean;
  originalPriceAmount: number | null;
  originalPriceDisplay: string | null;
  savingsAmount: number | null;
  savingsDisplay: string | null;
  discountPercent: number | null;
  discountLabel: string | null;
}

const NO_DISCOUNT: ResolvedDiscountOfferFields = {
  hasDiscount: false,
  originalPriceAmount: null,
  originalPriceDisplay: null,
  savingsAmount: null,
  savingsDisplay: null,
  discountPercent: null,
  discountLabel: null,
};

function resolveTierDiscountFields(
  pricingConfig: RegionalPricingConfig | null | undefined,
  tier: PackageTierKey,
  region: PriceRegionCode,
  currentAmount: number | null,
  isStarting: boolean
): ResolvedDiscountOfferFields {
  const rawDiscount = pricingConfig?.packageDiscounts?.[tier]?.[region];
  const computed = computeDiscountDetails({
    currentPrice: currentAmount,
    discount: rawDiscount,
  });
  if (!computed.hasDiscount) return NO_DISCOUNT;
  return {
    hasDiscount: true,
    originalPriceAmount: computed.originalPrice,
    originalPriceDisplay: formatPackagePrice(region, computed.originalPrice, isStarting),
    savingsAmount: computed.savingsAmount,
    savingsDisplay: formatPrice(region, computed.savingsAmount),
    discountPercent: computed.discountPercent,
    discountLabel: computed.label,
  };
}

export function resolveServiceRegionalOffer(
  svc: Pick<PublicService, "id" | "name" | "startingPrice" | "currency">,
  pricingConfig: RegionalPricingConfig | null | undefined,
  region: PriceRegionCode
): ResolvedDiscountOfferFields & {
  priceAmount: number | null;
  priceCurrency: string;
  priceDisplay: string | null;
  isStarting: boolean;
} {
  const targetCurrency = SUPPORTED_MARKETS[region].currency;
  const defs = resolvePackageDefinitions(pricingConfig);
  const matchedTier =
    SERVICE_ID_TO_TIER[svc.id] ||
    defs.find((d) => d.name.toLowerCase() === svc.name.trim().toLowerCase())?.key;

  if (matchedTier && pricingConfig) {
    if (matchedTier === "custom_system") {
      return {
        priceAmount: null,
        priceCurrency: targetCurrency,
        priceDisplay: null,
        isStarting: false,
        ...resolveTierDiscountFields(pricingConfig, matchedTier, region, null, false),
      };
    }
    const amt = pricingConfig.packages[matchedTier]?.[region] ?? null;
    const isStarting = isMarketStartingPrice(pricingConfig, matchedTier, region);
    return {
      priceAmount: amt,
      priceCurrency: targetCurrency,
      priceDisplay: formatPackagePrice(region, amt, isStarting),
      isStarting,
      ...resolveTierDiscountFields(pricingConfig, matchedTier, region, amt, isStarting),
    };
  }

  // Non-package custom service: show only if stored currency matches visitor's region (never convert currencies)
  const numeric = svc.startingPrice ? Number(svc.startingPrice) : NaN;
  if (
    svc.currency.toUpperCase() === targetCurrency &&
    Number.isFinite(numeric) &&
    numeric > 0
  ) {
    return {
      priceAmount: Math.round(numeric),
      priceCurrency: targetCurrency,
      priceDisplay: formatPrice(region, Math.round(numeric)),
      isStarting: true,
      ...NO_DISCOUNT,
    };
  }

  return {
    priceAmount: null,
    priceCurrency: targetCurrency,
    priceDisplay: null,
    isStarting: false,
    ...NO_DISCOUNT,
  };
}

export interface ResolvedSingleRegionPackage
  extends PackageDefinition,
    ResolvedDiscountOfferFields {
  priceAmount: number | null;
  priceDisplay: string | null;
  isStarting: boolean;
}

export function resolveRegionPackages(
  pricingConfig: RegionalPricingConfig,
  region: PriceRegionCode
): ResolvedSingleRegionPackage[] {
  const defs = resolvePackageDefinitions(pricingConfig);
  return defs.map((pkg) => {
    const raw = pkg.alwaysCustomQuote
      ? null
      : (pricingConfig.packages[pkg.key]?.[region] ?? null);
    const isStarting = isMarketStartingPrice(pricingConfig, pkg.key, region);
    return {
      ...pkg,
      priceAmount: raw,
      priceDisplay: formatPackagePrice(region, raw, isStarting),
      isStarting,
      ...resolveTierDiscountFields(pricingConfig, pkg.key, region, raw, isStarting),
    };
  });
}