import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { defaultFaqs, profile, siteUrl } from "@/lib/data";
import { getPublicFaqs, getPublicRegionalPricing } from "@/lib/cms/queries";
import { RegionalPricingView } from "@/components/pricing/regional-pricing-view";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqJsonLd, buildOfferCatalogJsonLd } from "@/lib/seo/schema";
import {
  formatPrice,
  getPriceRegion,
  normalizePriceRegionOverride,
} from "@/lib/pricing/regions";

export const dynamic = "force-dynamic";

const url = `${siteUrl}/pricing`;

export async function generateMetadata(): Promise<Metadata> {
  const [region, pricing] = await Promise.all([
    getPriceRegion(),
    getPublicRegionalPricing().catch(() => null),
  ]);
  const starterPrice = formatPrice(region, pricing?.packages.single_page?.[region]);
  const starterNote = starterPrice ? ` Packages start from ${starterPrice}.` : "";

  return buildPageMetadata({
    title: "Website Packages & Pricing",
    description: `Transparent website development packages and custom software scoping by ${profile.publicName}.${starterNote}`,
    path: "/pricing",
  });
}

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string }>;
}) {
  const sp = await searchParams;
  const region = await getPriceRegion(sp?.region);
  const devOverride =
    process.env.NODE_ENV !== "production"
      ? normalizePriceRegionOverride(sp?.region)
      : null;
  const pdfHref = devOverride
    ? `/api/pricing/pdf?region=${devOverride}`
    : "/api/pricing/pdf";

  const [pricingConfig, dbFaqs] = await Promise.all([
    getPublicRegionalPricing(),
    getPublicFaqs(),
  ]);
  const faqs = dbFaqs.length > 0 ? dbFaqs : defaultFaqs;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Pricing", item: url },
    ],
  };
  const offerCatalogJsonLd = {
    "@context": "https://schema.org",
    ...buildOfferCatalogJsonLd({
      regionalPricing: pricingConfig,
      priceRegion: region,
    }),
  };

  return (
    <div className="pb-20 pt-24 sm:pt-32">
      <div className="container max-w-5xl">
        <JsonLd data={breadcrumbJsonLd} />
        <JsonLd data={offerCatalogJsonLd} />
        {buildFaqJsonLd(faqs) ? <JsonLd data={buildFaqJsonLd(faqs)!} /> : null}

        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <Link href="/" className="transition-colors hover:text-foreground">
                Home
              </Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </li>
            <li aria-current="page" className="font-medium text-foreground">
              Pricing
            </li>
          </ol>
        </nav>

        <header className="mt-8 max-w-3xl">
          <p className="section-label">Packages · {profile.publicName}</p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Website packages &amp; transparent scoping
          </h1>
          <p className="mt-4 text-body text-muted-foreground sm:text-body-lg">
            Review clear one-time development packages for {profile.publicName}. Every project starts
            with a clear written quotation confirming your exact scope before any deposit.
          </p>
        </header>

        <section className="mt-10" aria-label="Website packages">
          <RegionalPricingView
            config={pricingConfig}
            region={region}
            pdfHref={pdfHref}
          />
        </section>
      </div>

      <FaqSection items={faqs} />
    </div>
  );
}