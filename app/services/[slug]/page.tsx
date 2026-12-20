import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Check, ChevronRight, ExternalLink, Tag } from "lucide-react";
import { getServicePillarBySlug, profile, SERVICE_PILLARS } from "@/lib/data";
import { getPublicProjects, getPublicRegionalPricing, getPublicServices } from "@/lib/cms/queries";
import { getPriceRegion, resolveServiceRegionalOffer } from "@/lib/pricing/regions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/json-ld";
import { SmartImage } from "@/components/smart-image";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildServiceJsonLd } from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return SERVICE_PILLARS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pillar = getServicePillarBySlug(slug);
  if (!pillar) return { title: "Service Not Found" };

  return buildPageMetadata({
    title: `${pillar.title} in Kandy & Sri Lanka`,
    description: pillar.description,
    path: `/services/${pillar.slug}`,
  });
}

export default async function ServicePillarPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pillar = getServicePillarBySlug(slug);
  if (!pillar) notFound();

  const [allProjects, allDbServices, regionalPricing, priceRegion] = await Promise.all([
    getPublicProjects(),
    getPublicServices().catch(() => []),
    getPublicRegionalPricing().catch(() => null),
    getPriceRegion(),
  ]);
  const matchingProjects = allProjects.filter((p) => p.serviceCategory === pillar.key);
  const matchingDbServices = allDbServices.filter((s) => s.servicePillar === pillar.key);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: pillar.title, path: `/services/${pillar.slug}` },
  ]);
  const serviceJsonLd = buildServiceJsonLd({
    name: pillar.title,
    description: pillar.description,
    path: `/services/${pillar.slug}`,
    serviceType: pillar.title,
  });

  return (
    <div className="pb-24 pt-24 sm:pt-32">
      <div className="container max-w-5xl">
        <JsonLd data={breadcrumbJsonLd} />
        <JsonLd data={serviceJsonLd} />

        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <Link href="/" className="hover:text-foreground">Home</Link>
              <ChevronRight className="size-3.5" />
            </li>
            <li className="flex items-center gap-1.5">
              <Link href="/services" className="hover:text-foreground">Services</Link>
              <ChevronRight className="size-3.5" />
            </li>
            <li aria-current="page" className="font-medium text-foreground">{pillar.title}</li>
          </ol>
        </nav>

        <header className="mt-8 max-w-3xl">
          <p className="section-label">{pillar.label} · {profile.publicName}</p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            {pillar.title}
          </h1>
          <p className="mt-4 text-body text-muted-foreground sm:text-body-lg">
            {pillar.description}
          </p>
          <p className="mt-3 text-sm font-medium text-primary">{pillar.pricingNote}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href={`/?service=${encodeURIComponent(pillar.slug)}#contact`}>
                Request a written proposal
              </Link>
            </Button>
            {pillar.key !== "creative_services" && (
              <Button asChild size="lg" variant="outline">
                <Link href="/pricing">View pricing</Link>
              </Button>
            )}
          </div>
        </header>

        <section className="mt-12 rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-semibold text-foreground">What this service covers</h2>
          <ul className="grid gap-3 sm:grid-cols-2 text-sm text-foreground/90">
            {pillar.capabilities.map((cap) => (
              <li key={cap} className="flex items-start gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{cap}</span>
              </li>
            ))}
          </ul>
          <p className="rounded-lg bg-secondary/60 p-3.5 text-xs leading-relaxed text-muted-foreground">
            <strong>Scope clarity:</strong> {pillar.scopeDisclaimer}
          </p>
        </section>

        {matchingDbServices.length > 0 && (
          <section className="mt-12 space-y-5">
            <h2 className="text-xl font-semibold text-foreground">
              Available {pillar.title} Offerings
            </h2>
            <div className="grid gap-5 md:grid-cols-2">
              {matchingDbServices.map((svc) => {
                const resolved = resolveServiceRegionalOffer(svc, regionalPricing, priceRegion);
                return (
                <article
                  key={svc.id}
                  className={
                    resolved.hasDiscount
                      ? "relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DC2626]/50 border-l-[6px] border-l-[#DC2626] bg-white p-6 space-y-4 ring-1 ring-[#DC2626]/35"
                      : "flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 space-y-4"
                  }
                >
                  <div>
                    {resolved.hasDiscount && resolved.discountLabel ? (
                      <div className="-ml-6 mb-3 inline-flex flex-wrap items-center gap-2 rounded-r-full bg-gradient-to-r from-[#DC2626] to-[#B91C1C] py-1.5 pl-6 pr-4 text-xs font-extrabold uppercase tracking-wider text-white">
                        <Tag className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>{resolved.discountLabel}</span>
                        {resolved.savingsDisplay ? (
                          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">
                            Save {resolved.savingsDisplay}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                    <h3 className="text-lg font-semibold text-foreground">{svc.name}</h3>
                    {resolved.priceDisplay ? (
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-semibold">
                        {resolved.hasDiscount && resolved.originalPriceDisplay ? (
                          <span className="text-slate-500 line-through">
                            Was {resolved.originalPriceDisplay}
                          </span>
                        ) : null}
                        <span className={resolved.hasDiscount ? "text-[#DC2626]" : "text-primary"}>
                          {resolved.priceDisplay}
                        </span>
                      </p>
                    ) : null}
                    {svc.deliveryEstimate && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Estimated delivery: {svc.deliveryEstimate}
                      </p>
                    )}
                    {svc.description && (
                      <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                        {svc.description}
                      </p>
                    )}
                    {svc.features.length > 0 && (
                      <ul className="mt-4 space-y-1.5 text-sm text-foreground/90">
                        {svc.features.map((f, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="pt-2">
                    <Button asChild size="sm">
                      <Link href={svc.ctaHref || "/contact"}>{svc.ctaLabel || "Request proposal"}</Link>
                    </Button>
                  </div>
                </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Related Industries */}
        <section className="mt-14 space-y-5">
          <h2 className="text-xl font-semibold text-foreground">Industries we serve</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {pillar.industries.map((ind) => (
              <Link
                key={ind.slug}
                href={`/industries/${ind.slug}`}
                className="group rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary/40"
              >
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                  {ind.name}
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{ind.summary}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Matching Published Portfolio Projects */}
        <section className="mt-14 border-t border-border pt-12 space-y-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Related portfolio projects
            </h2>
            <span className="text-xs font-medium text-muted-foreground">
              {matchingProjects.length} published
            </span>
          </div>

          {matchingProjects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
              <p className="text-sm font-medium text-foreground">
                Published {pillar.title.toLowerCase()} examples will appear here as they are added.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Message {profile.email} or use the enquiry form to discuss your requirements.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {matchingProjects.map((p) => {
                const img = p.thumbnailUrl || p.coverUrl;
                const external = p.liveUrl || p.demoUrl;
                return (
                  <article key={p.id} className="rounded-xl border border-border bg-surface overflow-hidden flex flex-col">
                    {img && (
                      <Link href={`/projects/${p.slug}`} className="relative block aspect-[16/9] bg-neutral-900 overflow-hidden">
                        <SmartImage src={img} alt={p.title} sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                      </Link>
                    )}
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <Badge variant={p.classification === "client_work" ? "default" : "accent"}>
                          {p.classification === "client_work" ? "Client Case Study" : "Design Concept"}
                        </Badge>
                        <h3 className="mt-2.5 text-lg font-semibold text-foreground">{p.title}</h3>
                        {p.shortDescription && (
                          <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">{p.shortDescription}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-3 pt-3 border-t border-border text-sm">
                        <Link href={`/projects/${p.slug}`} className="font-medium text-primary hover:underline inline-flex items-center gap-1">
                          View details <ArrowRight className="size-3.5" />
                        </Link>
                        {external && (
                          <a href={external} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs">
                            {p.liveUrl ? "Live site" : "Demo"} <ExternalLink className="size-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div className="mt-12 pt-8 border-t border-border">
          <Button asChild variant="ghost">
            <Link href="/services">
              <ArrowLeft className="size-4" />
              All services
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
