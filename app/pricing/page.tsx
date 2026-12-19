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
  formatRegionalPrice,
  MARKET_LIST,
  PACKAGE_DEFINITIONS,
} from "@/lib/regional-pricing";

export const revalidate = 60;

const url = `${siteUrl}/pricing`;

export async function generateMetadata(): Promise<Metadata> {
  const pricing = await getPublicRegionalPricing().catch(() => null);
  const lkStarter = formatRegionalPrice(pricing?.packages.single_page?.LK, "LK");
  const starterNote = lkStarter ? ` Sri Lanka packages start from ${lkStarter}.` : "";

  return buildPageMetadata({
    title: "Website Packages & Regional Pricing (Sri Lanka, AU, US, UK)",
    description: `Transparent website development packages for Sri Lanka (LKR), Australia (AUD), the United States (USD), and the United Kingdom (GBP).${starterNote}`,
    path: "/pricing",
  });
}

export default async function PricingPage() {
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
    ...buildOfferCatalogJsonLd({ regionalPricing: pricingConfig }),
  };
  const configuredMarketRows = PACKAGE_DEFINITIONS.filter((pkg) => !pkg.alwaysCustomQuote)
    .map((pkg) => ({
      name: pkg.name,
      prices: MARKET_LIST.map((m) => ({
        market: m.label,
        formatted: formatRegionalPrice(pricingConfig.packages[pkg.key]?.[m.code], m.code),
      })).filter((p) => Boolean(p.formatted)),
    }))
    .filter((row) => row.prices.length > 0);

  return (
    <div className="pb-20 pt-24 sm:pt-32">
      <div className="container max-w-5xl">
        <JsonLd data={breadcrumbJsonLd} />
        <JsonLd data={offerCatalogJsonLd} />
        {buildFaqJsonLd(faqs) ? <JsonLd data={buildFaqJsonLd(faqs)!} /> : null}

        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <Link href="/" className="transition-colors hover:text-foreground">Home</Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </li>
            <li aria-current="page" className="font-medium text-foreground">Pricing</li>
          </ol>
        </nav>

        <header className="mt-8 max-w-3xl">
          <p className="section-label">Regional Packages · Informational Only</p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Website packages &amp; transparent scoping
          </h1>
          <p className="mt-4 text-body text-muted-foreground sm:text-body-lg">
            Choose your market below to view owner-approved regional pricing for {profile.publicName}.
            Where a fixed regional amount is not published, request a clear written quotation tailored
            to your exact requirements.
          </p>
        </header>

        <section className="mt-10" aria-label="Regional website packages">
          <RegionalPricingView config={pricingConfig} />
        </section>

        {configuredMarketRows.length > 0 && (
          <section
            className="mt-10 rounded-2xl border border-border bg-surface p-6"
            aria-label="Published regional pricing summary"
          >
            <h2 className="text-base font-semibold text-foreground">
              Published Market Price Summary (Informational)
            </h2>
            <dl className="mt-3 grid gap-3 sm:grid-cols-3 text-sm">
              {configuredMarketRows.map((row) => (
                <div key={row.name} className="rounded-lg border border-border bg-background p-3.5">
                  <dt className="font-semibold text-foreground">{row.name}</dt>
                  <dd className="mt-1 space-y-0.5 text-xs text-muted-foreground">
                    {row.prices.map((p) => (
                      <div key={p.market}>
                        {p.market}: <span className="font-medium text-foreground">{p.formatted}</span>
                      </div>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>

      <div className="mt-16">
        <FaqSection items={faqs} />
      </div>
    </div>
  );
}
