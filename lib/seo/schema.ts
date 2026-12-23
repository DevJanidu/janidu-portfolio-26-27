import { profile, SERVICE_PILLARS, siteUrl } from "@/lib/data";
import type { PublicService } from "@/lib/cms/queries";
import {
  DEFAULT_PRICE_REGION,
  resolveServiceRegionalOffer,
  type PriceRegionCode,
} from "@/lib/pricing/regions";
import {
  resolvePackageDefinitions,
  SUPPORTED_MARKETS,
  type RegionalPricingConfig,
} from "@/lib/regional-pricing";

export const ENTITY_IDS = {
  website: `${siteUrl}/#website`,
  organization: `${siteUrl}/#organization`,
  localBusiness: `${siteUrl}/#local-business`,
  founder: `${siteUrl}/#founder`,
};

export interface SiteIdentityOverrides {
  siteName?: string;
  description?: string;
  email?: string;
  whatsapp?: string;
  linkedinUrl?: string;
  otherSocials?: Array<{ label: string; url: string }>;
  services?: PublicService[];
  regionalPricing?: RegionalPricingConfig | null;
  priceRegion?: PriceRegionCode;
}

function collectVerifiedSameAs(overrides?: SiteIdentityOverrides): string[] {
  const set = new Set<string>();
  const linkedin = overrides?.linkedinUrl?.trim() || profile.socials.linkedin;
  if (linkedin) set.add(linkedin);
  if (Array.isArray(overrides?.otherSocials)) {
    for (const item of overrides.otherSocials) {
      if (item?.url && /^https?:\/\//i.test(item.url)) {
        set.add(item.url.trim());
      }
    }
  }
  return Array.from(set);
}

/**
 * Connected Entity Graph:
 * - Entity A: JaniduDev Studio (Organization + ProfessionalService)
 * - Entity B: Janidu Dhakshitha Yapa (Person / Founder)
 * - WebSite referencing Publisher/Organization
 */
export function buildSiteGraphJsonLd(
  overrides?: SiteIdentityOverrides
): Record<string, unknown> {
  const brandName = profile.publicName;
  const email = overrides?.email?.trim() || profile.email;
  const offerCatalog = buildOfferCatalogJsonLd({
    services: overrides?.services,
    regionalPricing: overrides?.regionalPricing,
    priceRegion: overrides?.priceRegion,
  });
  const whatsapp = overrides?.whatsapp?.trim() || profile.whatsapp;
  const sameAs = collectVerifiedSameAs(overrides);
  const description =
    overrides?.description?.trim() ||
    "Independent freelance web development and custom software studio founded by Janidu Dhakshitha Yapa in Kandy, Sri Lanka, serving businesses in Sri Lanka, Australia, the United States, the United Kingdom, and worldwide.";

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": ENTITY_IDS.founder,
        name: profile.name,
        alternateName: ["Janidu Yapa", "Web by Janidu", "JaniduDev"],
        url: `${siteUrl}/about`,
        jobTitle: "Independent Web Designer & Developer",
        description: profile.experienceLine,
        email,
        knowsLanguage: profile.languages,
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: profile.education.institution,
        },
        worksFor: { "@id": ENTITY_IDS.organization },
        homeLocation: {
          "@type": "Place",
          name: "Kandy, Central Province, Sri Lanka",
        },
        sameAs,
      },
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": ENTITY_IDS.organization,
        name: brandName,
        alternateName: ["JaniduDev Studio", "JaniduDev", "Janidu Dev"],
        url: `${siteUrl}/`,
        logo: {
          "@type": "ImageObject",
          url: `${siteUrl}/icon-512.png`,
          width: 512,
          height: 512,
        },
        image: `${siteUrl}/opengraph-image`,
        description,
        email,
        telephone: whatsapp,
        founder: { "@id": ENTITY_IDS.founder },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Kandy",
          addressRegion: "Central Province",
          addressCountry: "LK",
        },
        areaServed: [
          { "@type": "City", name: "Kandy" },
          { "@type": "Country", name: "Sri Lanka" },
          { "@type": "Country", name: "Australia" },
          { "@type": "Country", name: "United States" },
          { "@type": "Country", name: "United Kingdom" },
        ],
        knowsLanguage: profile.languages,
        sameAs,
        hasOfferCatalog: offerCatalog,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          email,
          telephone: whatsapp,
          availableLanguage: profile.languages,
        },
      },
      {
        "@type": "WebSite",
        "@id": ENTITY_IDS.website,
        url: `${siteUrl}/`,
        name: brandName,
        alternateName: ["JaniduDev Studio", "JaniduDev"],
        inLanguage: "en",
        publisher: { "@id": ENTITY_IDS.organization },
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith("http")
        ? item.path
        : `${siteUrl}${item.path === "/" ? "/" : item.path}`,
    })),
  };
}

export function buildWebPageJsonLd(params: {
  path: string;
  name: string;
  description: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage" | "ProfilePage";
  mainEntityId?: string;
}): Record<string, unknown> {
  const url = `${siteUrl}${params.path === "/" ? "/" : params.path}`;
  return {
    "@context": "https://schema.org",
    "@type": params.type || "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: params.name,
    description: params.description,
    isPartOf: { "@id": ENTITY_IDS.website },
    about: { "@id": ENTITY_IDS.organization },
    ...(params.mainEntityId ? { mainEntity: { "@id": params.mainEntityId } } : {}),
  };
}

export function buildServiceJsonLd(params: {
  name: string;
  description: string;
  path: string;
  serviceType: string;
  areaServed?: string[];
}): Record<string, unknown> {
  const url = `${siteUrl}${params.path}`;
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: params.name,
    description: params.description,
    url,
    serviceType: params.serviceType,
    provider: { "@id": ENTITY_IDS.organization },
    areaServed: (params.areaServed || ["LK", "AU", "US", "GB"]).map((code) => ({
      "@type": "Country",
      name: code === "LK" ? "Sri Lanka" : code === "AU" ? "Australia" : code === "US" ? "United States" : code === "GB" ? "United Kingdom" : code,
    })),
  };
}

export function buildFaqJsonLd(
  items: Array<{ question: string; answer: string }>
): Record<string, unknown> | null {
  if (!items || items.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildOfferCatalogJsonLd(params?: {
  services?: PublicService[];
  regionalPricing?: RegionalPricingConfig | null;
  priceRegion?: PriceRegionCode;
}): Record<string, unknown> {
  const region: PriceRegionCode = params?.priceRegion || DEFAULT_PRICE_REGION;
  const currency = SUPPORTED_MARKETS[region].currency;
  const itemListElement: Array<Record<string, unknown>> = [];

  for (const pillar of SERVICE_PILLARS) {
    itemListElement.push({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: pillar.title,
        description: pillar.tagline,
        url: `${siteUrl}/services/${pillar.slug}`,
      },
    });
  }

  for (const svc of params?.services || []) {
    const resolved = resolveServiceRegionalOffer(svc, params?.regionalPricing, region);
    const hasPrice = typeof resolved.priceAmount === "number" && resolved.priceAmount > 0;
    itemListElement.push({
      "@type": "Offer",
      ...(hasPrice
        ? {
            price: resolved.priceAmount,
            priceCurrency: resolved.priceCurrency,
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: resolved.priceAmount,
              priceCurrency: resolved.priceCurrency,
            },
          }
        : {}),
      itemOffered: {
        "@type": "Service",
        name: svc.name,
        description: svc.description || svc.name,
        url: `${siteUrl}/services`,
      },
    });
  }

  if (params?.regionalPricing) {
    for (const pkg of resolvePackageDefinitions(params?.regionalPricing)) {
      const amt = pkg.alwaysCustomQuote ? null : (params.regionalPricing.packages[pkg.key]?.[region] ?? null);
      const hasPrice = typeof amt === "number" && Number.isFinite(amt) && amt > 0;
      itemListElement.push({
        "@type": "Offer",
        ...(hasPrice
          ? {
              price: amt,
              priceCurrency: currency,
              priceSpecification: {
                "@type": "UnitPriceSpecification",
                price: amt,
                priceCurrency: currency,
              },
            }
          : {}),
        itemOffered: {
          "@type": "Service",
          name: pkg.name,
          description: pkg.tagline,
          url: `${siteUrl}/pricing`,
        },
      });
    }
  }

  return {
    "@type": "OfferCatalog",
    "@id": `${siteUrl}/#offer-catalog`,
    name: `${profile.publicName} Services & Packages`,
    itemListElement,
  };
}

export function buildArticleJsonLd(params: {
  title: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
  keywords?: string[];
}): Record<string, unknown> {
  const url = `${siteUrl}${params.path}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: params.title,
    description: params.description,
    url,
    mainEntityOfPage: url,
    image: `${siteUrl}/opengraph-image`,
    datePublished: params.datePublished,
    dateModified: params.dateModified,
    author: { "@id": ENTITY_IDS.founder },
    publisher: { "@id": ENTITY_IDS.organization },
    inLanguage: "en",
    ...(params.keywords?.length ? { keywords: params.keywords.join(", ") } : {}),
  };
}
