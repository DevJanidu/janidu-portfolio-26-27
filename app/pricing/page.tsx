import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight, Download, ShieldCheck } from "lucide-react";
import { defaultFaqs, profile, siteUrl } from "@/lib/data";
import { getPublicFaqs, getPublicRegionalPricing } from "@/lib/cms/queries";
import { RegionalPricingView } from "@/components/pricing/regional-pricing-view";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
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
    <div>
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={offerCatalogJsonLd} />
      {buildFaqJsonLd(faqs) ? <JsonLd data={buildFaqJsonLd(faqs)!} /> : null}

      {/* Dark Navy Pricing Header Band */}
      <section className="bg-[#091C44] pb-10 pt-6 text-white md:pb-14 md:pt-10">
        <div className="container">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-300">
              <li className="flex items-center gap-1.5">
                <Link href="/" className="inline-flex min-h-[36px] items-center hover:text-white">
                  Home
                </Link>
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </li>
              <li aria-current="page" className="font-semibold text-white">
                Pricing
              </li>
            </ol>
          </nav>

          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <header className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#93C5FD]">
                Packages &middot; {profile.publicName}
              </p>
              <h1 className="type-display mt-2 text-white">
                Website packages &amp; transparent scoping
              </h1>
              <p className="type-lead prose-width mt-3 text-slate-200">
                Review clear one-time development packages for {profile.publicName}. Every project starts with a clear written quotation confirming your exact scope before any deposit.
              </p>
            </header>

            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
              <Button
                asChild
                size="lg"
                className="h-12 w-full rounded-xl bg-white text-base font-semibold text-foreground hover:bg-slate-100 sm:w-auto"
              >
                <a href={pdfHref} download>
                  <Download className="size-4" aria-hidden="true" />
                  Download price guide (PDF)
                </a>
              </Button>
            </div>
          </div>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-slate-100">
            <ShieldCheck className="size-4 text-[#60A5FA]" aria-hidden="true" />
            <span>50% advance to start &middot; 50% before public launch</span>
          </div>
        </div>
      </section>

      <section className="section-pad bg-background" aria-label="Website packages">
        <div className="container">
          <RegionalPricingView
            config={pricingConfig}
            region={region}
            pdfHref={pdfHref}
          />
        </div>
      </section>

      <FaqSection items={faqs} />
    </div>
  );
}
