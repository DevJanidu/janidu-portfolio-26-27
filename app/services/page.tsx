import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check, ChevronRight, Download } from "lucide-react";
import { INDUSTRY_PAGES, profile, SERVICE_PILLARS, siteUrl } from "@/lib/data";
import { getPublicProjects, getPublicRegionalPricing, getPublicServices } from "@/lib/cms/queries";
import { getPriceRegion, resolveServiceRegionalOffer } from "@/lib/pricing/regions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildOfferCatalogJsonLd,
  buildWebPageJsonLd,
} from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const dbServices = await getPublicServices().catch(() => []);
  const customNames = dbServices.map((s) => s.name).filter(Boolean).slice(0, 4);
  const extra = customNames.length > 0 ? ` Including ${customNames.join(", ")}.` : "";

  return buildPageMetadata({
    title: "Web Development & Custom Software Services",
    description: `Website Development, Business Software Solutions, and Creative Services by JaniduDev Studio in Kandy, Sri Lanka.${extra}`,
    path: "/services",
  });
}

export default async function ServicesOverviewPage() {
  const [publishedProjects, dbServices, regionalPricing, priceRegion] = await Promise.all([
    getPublicProjects(),
    getPublicServices(),
    getPublicRegionalPricing(),
    getPriceRegion(),
  ]);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
  ]);
  const webPageJsonLd = buildWebPageJsonLd({
    path: "/services",
    type: "CollectionPage",
    name: "Web Development & Business Software Services | JaniduDev Studio",
    description:
      "Website Development, Business Software Solutions, and Creative Services by JaniduDev Studio.",
  });
  const offerCatalogJsonLd = {
    "@context": "https://schema.org",
    ...buildOfferCatalogJsonLd({ services: dbServices, regionalPricing, priceRegion }),
  };

  return (
    <div className="pb-24 pt-24 sm:pt-32">
      <div className="container max-w-6xl">
        <JsonLd data={breadcrumbJsonLd} />
        <JsonLd data={webPageJsonLd} />
        <JsonLd data={offerCatalogJsonLd} />

        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <Link href="/" className="transition-colors hover:text-foreground">Home</Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </li>
            <li aria-current="page" className="font-medium text-foreground">Services &amp; Industries</li>
          </ol>
        </nav>

        <header className="mt-8 max-w-3xl">
          <p className="section-label">Services · {profile.publicName}</p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Websites, business software &amp; creative services
          </h1>
          <p className="mt-4 text-body text-muted-foreground sm:text-body-lg">
            Delivered directly by an independent solo web developer based in Sri Lanka, with clear
            written scope, honest timelines, and no agency handoffs.
          </p>
        </header>

        {/* Three Core Service Pillars */}
        <section className="mt-12 grid gap-6 lg:grid-cols-3" aria-label="Core service pillars">
          {SERVICE_PILLARS.map((pillar) => {
            const matchingCount = publishedProjects.filter(
              (p) => p.serviceCategory === pillar.key
            ).length;
            return (
              <article
                key={pillar.slug}
                className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">
                      {pillar.label}
                    </span>
                    {matchingCount > 0 && (
                      <Badge variant="outline">
                        {matchingCount} published {matchingCount === 1 ? "project" : "projects"}
                      </Badge>
                    )}
                  </div>
                  <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-foreground">
                    {pillar.title}
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {pillar.tagline}
                  </p>
                  <p className="mt-3 text-xs font-medium text-foreground/80">
                    {pillar.pricingNote}
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-foreground/90">
                    {pillar.capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-border flex items-center justify-between gap-2">
                  <Link
                    href={`/services/${pillar.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                  >
                    Explore {pillar.title}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </section>

        {/* Dedicated Industry Solutions */}
        <section className="mt-20 border-t border-border pt-14" aria-label="Industries served">
          <div className="max-w-2xl">
            <p className="section-label">Industries</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Tailored websites by industry
            </h2>
            <p className="mt-2 text-body text-muted-foreground">
              Explore what is included for your sector—plus relevant published case studies or design concepts.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {INDUSTRY_PAGES.map((ind) => (
              <Link
                key={ind.slug}
                href={`/industries/${ind.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
              >
                <div>
                  <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                    {ind.name}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {ind.description}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary">
                  View industry details
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {dbServices.length > 0 && (
          <section className="mt-16 border-t border-border pt-14">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Additional Studio Offerings
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {dbServices.map((svc) => {
                const offer = resolveServiceRegionalOffer(svc, regionalPricing, priceRegion);
                const formattedPrice = offer.priceDisplay;
                return (
                  <div key={svc.id} className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-semibold text-foreground">{svc.name}</h3>
                        {formattedPrice ? (
                          <span className="shrink-0 rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                            {formattedPrice}
                          </span>
                        ) : (
                          <span className="shrink-0 rounded-md border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">
                            Custom quote
                          </span>
                        )}
                      </div>
                      {svc.description && (
                        <p className="text-sm text-muted-foreground leading-relaxed">{svc.description}</p>
                      )}
                      {svc.features.length > 0 && (
                        <ul className="space-y-1.5 pt-1 text-xs text-foreground/90">
                          {svc.features.map((f, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{svc.deliveryEstimate || "Written quote first"}</span>
                      <Link href={svc.ctaHref || "/pricing"} className="font-semibold text-primary hover:underline">
                        {svc.ctaLabel || "View pricing"} →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section className="mt-16 rounded-2xl border border-border bg-surface p-6 sm:p-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Ready for a clear written proposal?
            </h2>
            <p className="mt-2 text-body text-muted-foreground">
              Share your business goals via the enquiry form or WhatsApp. No obligation and no hidden fees.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/#contact">Start a project</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/pricing">View pricing</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="/api/pricing/pdf" download>
                <Download className="mr-2 size-4" aria-hidden="true" />
                Download price guide (PDF)
              </a>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
