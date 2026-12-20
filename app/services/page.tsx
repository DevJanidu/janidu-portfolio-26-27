import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Briefcase,
  Check,
  ChevronRight,
  Compass,
  Download,
  Feather,
  Layers,
  Scissors,
  Sparkles,
  Tag,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { INDUSTRY_PAGES, profile, SERVICE_PILLARS } from "@/lib/data";
import { getPublicProjects, getPublicRegionalPricing, getPublicServices } from "@/lib/cms/queries";
import { getPriceRegion, resolveServiceRegionalOffer } from "@/lib/pricing/regions";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildOfferCatalogJsonLd,
  buildWebPageJsonLd,
} from "@/lib/seo/schema";
import { cn } from "@/lib/utils";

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

const INDUSTRY_ICONS: Record<string, LucideIcon> = {
  "salons-and-spas": Scissors,
  "tourism-and-hospitality": Compass,
  "food-and-catering": UtensilsCrossed,
  "professional-services": Briefcase,
  "creative-and-editorial": Feather,
  "saas-and-web-apps": Layers,
};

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
    <div>
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={webPageJsonLd} />
      <JsonLd data={offerCatalogJsonLd} />

      {/* Top Editorial Header + Quick-Jump Rail */}
      <section className="border-b border-border bg-white pb-8 pt-6 md:pb-12 md:pt-10">
        <div className="container">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-600">
              <li className="flex items-center gap-1.5">
                <Link href="/" className="inline-flex min-h-[36px] items-center hover:text-foreground">
                  Home
                </Link>
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </li>
              <li aria-current="page" className="font-semibold text-foreground">
                Services &amp; Industries
              </li>
            </ol>
          </nav>

          <header className="mt-4 max-w-3xl">
            <p className="section-label">Services &middot; {profile.publicName}</p>
            <h1 className="type-display mt-2 text-foreground">
              Websites, business software &amp; creative services
            </h1>
            <p className="type-lead prose-width mt-3 text-slate-700">
              Delivered directly by an independent solo web developer based in Sri Lanka, with clear written scope, honest timelines, and no agency handoffs.
            </p>
          </header>

          <nav
            aria-label="Jump to services section"
            className="mt-6 flex flex-wrap items-center gap-2"
          >
            <a
              href="#pillars"
              className="inline-flex min-h-[44px] items-center rounded-full border border-primary bg-primary px-4 text-sm font-semibold text-white"
            >
              Core Pillars
            </a>
            <a
              href="#industries"
              className="inline-flex min-h-[44px] shrink-0 snap-start items-center rounded-full border border-border bg-[#FAF9F6] px-4 text-sm font-semibold text-slate-700 hover:text-foreground"
            >
              By Industry
            </a>
            {dbServices.length > 0 ? (
              <a
                href="#offerings"
                className="inline-flex min-h-[44px] shrink-0 snap-start items-center rounded-full border border-border bg-[#FAF9F6] px-4 text-sm font-semibold text-slate-700 hover:text-foreground"
              >
                Packages &amp; Add-ons
              </a>
            ) : null}
            <a
              href="#proposal"
              className="inline-flex min-h-[44px] shrink-0 snap-start items-center rounded-full border border-border bg-[#FAF9F6] px-4 text-sm font-semibold text-slate-700 hover:text-foreground"
            >
              Get Proposal
            </a>
          </nav>
        </div>
      </section>

      {/* Three Core Service Pillars */}
      <section id="pillars" className="section-pad scroll-mt-16 bg-[#FAF9F6]" aria-label="Core service pillars">
        <div className="container">
          <div className="max-w-2xl">
            <p className="section-label">Core Disciplines</p>
            <h2 className="type-h2 mt-2 text-foreground">
              Three focused service pillars
            </h2>
          </div>

          <div className="mt-8 grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
            {SERVICE_PILLARS.map((pillar, idx) => {
              const matchingCount = publishedProjects.filter(
                (p) => p.serviceCategory === pillar.key
              ).length;
              const isHighlighted = idx === 1;
              return (
                <article
                  key={pillar.slug}
                  className={cn(
                    "flex min-w-0 flex-col justify-between rounded-2xl border p-5 shadow-card md:rounded-[20px] md:p-7",
                    isHighlighted
                      ? "border-primary bg-[#091C44] text-white shadow-elevated"
                      : "border-border bg-white text-foreground"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider",
                          isHighlighted
                            ? "bg-white/15 text-[#93C5FD]"
                            : "bg-accent text-primary"
                        )}
                      >
                        {pillar.label}
                      </span>
                      {matchingCount > 0 ? (
                        <span
                          className={cn(
                            "text-xs font-semibold",
                            isHighlighted ? "text-slate-200" : "text-slate-600"
                          )}
                        >
                          {matchingCount} {matchingCount === 1 ? "project" : "projects"}
                        </span>
                      ) : null}
                    </div>

                    <h3
                      className={cn(
                        "type-h3 mt-4",
                        isHighlighted ? "text-white" : "text-foreground"
                      )}
                    >
                      {pillar.title}
                    </h3>
                    <p
                      className={cn(
                        "type-body mt-2",
                        isHighlighted ? "text-slate-200" : "text-slate-700"
                      )}
                    >
                      {pillar.tagline}
                    </p>
                    <p
                      className={cn(
                        "type-small mt-3 font-semibold",
                        isHighlighted ? "text-[#93C5FD]" : "text-primary"
                      )}
                    >
                      {pillar.pricingNote}
                    </p>

                    <ul
                      className={cn(
                        "mt-4 space-y-2.5 text-[15px]",
                        isHighlighted ? "text-slate-100" : "text-slate-700"
                      )}
                    >
                      {pillar.capabilities.map((cap) => (
                        <li key={cap} className="flex items-start gap-2.5">
                          <Check
                            className={cn(
                              "mt-0.5 size-4 shrink-0",
                              isHighlighted ? "text-[#60A5FA]" : "text-primary"
                            )}
                            aria-hidden="true"
                          />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={cn(
                      "mt-6 border-t pt-5",
                      isHighlighted ? "border-white/15" : "border-border"
                    )}
                  >
                    <Button
                      asChild
                      size="lg"
                      variant={isHighlighted ? "secondary" : "default"}
                      className={cn(
                        "h-12 w-full rounded-xl text-base font-semibold",
                        isHighlighted
                          ? "border-0 bg-white text-foreground hover:bg-slate-100"
                          : ""
                      )}
                    >
                      <Link href={`/services/${pillar.slug}`}>
                        Explore {pillar.title}
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dedicated Industry Solutions on Tinted Brand Blue */}
      <section id="industries" className="section-pad scroll-mt-16 border-t border-slate-200/70 bg-[#F2F6FC]" aria-label="Industries served">
        <div className="container">
          <div className="max-w-2xl">
            <p className="section-label">Industries</p>
            <h2 className="type-h2 mt-2 text-foreground">
              Tailored websites by industry
            </h2>
            <p className="type-lead prose-width mt-2 text-slate-700">
              Explore what is included for your sector, plus relevant published builds and workflow architecture.
            </p>
          </div>

          <div className="mt-8 grid auto-rows-fr grid-cols-1 gap-4 min-[360px]:grid-cols-2 md:gap-6 lg:grid-cols-3">
            {INDUSTRY_PAGES.map((ind) => {
              const Icon = INDUSTRY_ICONS[ind.slug] || Sparkles;
              return (
                <Link
                  key={ind.slug}
                  href={`/industries/${ind.slug}`}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card transition-all hover:border-primary/40 hover:shadow-elevated active:scale-[0.98] md:rounded-[20px] md:p-6"
                >
                  <div>
                    <div className="flex size-10 items-center justify-center rounded-xl bg-accent text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <h3 className="type-h3 mt-3 text-foreground group-hover:text-primary">
                      {ind.name}
                    </h3>
                    <p className="type-small mt-1.5 line-clamp-2 text-slate-700">
                      {ind.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 border-t border-slate-100 pt-3 text-sm font-semibold text-primary">
                    <span>Explore sector</span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dynamic Studio Offerings from CMS */}
      {dbServices.length > 0 ? (
        <section id="offerings" className="section-pad scroll-mt-16 border-t border-border bg-white">
          <div className="container">
            <div className="max-w-2xl">
              <p className="section-label">Catalog</p>
              <h2 className="type-h2 mt-2 text-foreground">
                Studio service offerings
              </h2>
            </div>

            <div className="mt-8 grid auto-rows-fr gap-5 md:grid-cols-2 md:gap-6">
              {dbServices.map((svc) => {
                const offer = resolveServiceRegionalOffer(svc, regionalPricing, priceRegion);
                const formattedPrice = offer.priceDisplay;
                return (
                  <div
                    key={svc.id}
                    className={cn(
                      "relative flex flex-col justify-between space-y-5 overflow-hidden rounded-2xl border p-5 md:rounded-[20px] md:p-6",
                      offer.hasDiscount
                        ? "border-[#DC2626]/50 border-l-[6px] border-l-[#DC2626] bg-white ring-1 ring-[#DC2626]/40 shadow-card"
                        : "border-border bg-[#FAF9F6]"
                    )}
                  >
                    <div className="space-y-3">
                      {offer.hasDiscount && offer.discountLabel ? (
                        <div className="-ml-5 -mt-1 flex flex-wrap items-center gap-2 md:-ml-6">
                          <div className="inline-flex flex-wrap items-center gap-2 rounded-r-full bg-gradient-to-r from-[#DC2626] to-[#B91C1C] py-1.5 pl-5 pr-4 text-xs font-extrabold uppercase tracking-wider text-white md:pl-6">
                            <Tag className="size-3.5 shrink-0" aria-hidden="true" />
                            <span>{offer.discountLabel}</span>
                            {offer.savingsDisplay ? (
                              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">
                                Save {offer.savingsDisplay}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      ) : null}
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="type-h3 text-foreground">{svc.name}</h3>
                        {formattedPrice ? (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {offer.hasDiscount && offer.originalPriceDisplay ? (
                              <span className="text-xs font-semibold text-slate-500 line-through">
                                {offer.originalPriceDisplay}
                              </span>
                            ) : null}
                            <span
                              className={cn(
                                "shrink-0 rounded-full px-3 py-1 text-xs font-bold",
                                offer.hasDiscount
                                  ? "bg-[#DC2626] text-white"
                                  : "bg-accent text-primary"
                              )}
                            >
                              {formattedPrice}
                            </span>
                          </div>
                        ) : (
                          <span className="shrink-0 rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-slate-700">
                            Custom quote
                          </span>
                        )}
                      </div>
                      {svc.description ? (
                        <p className="type-body prose-width text-slate-700">{svc.description}</p>
                      ) : null}
                      {svc.features.length > 0 ? (
                        <ul className="space-y-2 pt-1 text-[15px] text-slate-700">
                          {svc.features.map((f, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                      <span className="type-small text-slate-600">
                        {svc.deliveryEstimate || "Written quote first"}
                      </span>
                      <Link
                        href={svc.ctaHref || "/pricing"}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                      >
                        <span>{svc.ctaLabel || "View pricing"}</span>
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Dark Navy Proposal CTA */}
      <section id="proposal" className="section-pad scroll-mt-16 bg-[#091C44] text-white">
        <div className="container">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#93C5FD]">
                Next step
              </p>
              <h2 className="type-h2 mt-2 text-white">
                Ready for a clear written proposal?
              </h2>
              <p className="type-lead prose-width mt-2 text-slate-200">
                Share your business goals via the enquiry form or WhatsApp. No obligation and no hidden fees.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
              <Button asChild size="lg" className="h-12 w-full rounded-xl bg-white text-base font-semibold text-foreground hover:bg-slate-100 sm:w-auto">
                <Link href="/#contact">Start a project</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 w-full rounded-xl border-white/35 bg-white/10 text-base font-semibold text-white hover:bg-white/20 sm:w-auto">
                <Link href="/pricing">View pricing</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 w-full rounded-xl border-white/35 bg-white/10 text-base font-semibold text-white hover:bg-white/20 sm:w-auto">
                <a href="/api/pricing/pdf" download>
                  <Download className="size-4" aria-hidden="true" />
                  Download price guide (PDF)
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
