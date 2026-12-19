import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Check, ChevronRight } from "lucide-react";
import { getIndustryPageBySlug, INDUSTRY_PAGES, profile } from "@/lib/data";
import { getPublicProjects, getPublicSiteSettings } from "@/lib/cms/queries";
import { formatWhatsappHref } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/json-ld";
import { SmartImage } from "@/components/smart-image";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildServiceJsonLd } from "@/lib/seo/schema";

export const revalidate = 60;

export function generateStaticParams() {
  return INDUSTRY_PAGES.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const ind = getIndustryPageBySlug(slug);
  if (!ind) return { title: "Industry Not Found" };

  return buildPageMetadata({
    title: `${ind.name} Websites & Booking Systems`,
    description: ind.description,
    path: `/industries/${ind.slug}`,
  });
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = getIndustryPageBySlug(slug);
  if (!industry) notFound();

  const [allProjects, siteSettings] = await Promise.all([
    getPublicProjects(),
    getPublicSiteSettings(),
  ]);
  const whatsappHref =
    formatWhatsappHref(siteSettings?.publicWhatsapp) || profile.whatsappHref;
  const matchSet = new Set(industry.categorySlugsToMatch);
  const matchingProjects = allProjects.filter(
    (p) => (p.categorySlug && matchSet.has(p.categorySlug))
  );

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: industry.name, path: `/industries/${industry.slug}` },
  ]);
  const serviceJsonLd = buildServiceJsonLd({
    name: `${industry.name} Website Development`,
    description: industry.description,
    path: `/industries/${industry.slug}`,
    serviceType: `${industry.name} web development`,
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
              <Link href="/services" className="hover:text-foreground">Services &amp; Industries</Link>
              <ChevronRight className="size-3.5" />
            </li>
            <li aria-current="page" className="font-medium text-foreground">{industry.name}</li>
          </ol>
        </nav>

        <header className="mt-8 max-w-3xl">
          <p className="section-label">Industry Focus · {industry.name}</p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            {industry.headline}
          </h1>
          <p className="mt-4 text-body text-muted-foreground sm:text-body-lg">
            {industry.description}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href={`/?industry=${encodeURIComponent(industry.slug)}#contact`}>
                Request a {industry.name} proposal
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/pricing">View regional packages</Link>
            </Button>
          </div>
        </header>

        <section className="mt-12 rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-semibold text-foreground">
            Key capabilities for {industry.name}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 text-sm text-foreground/90">
            {industry.keyFeatures.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
          <p className="rounded-lg bg-secondary/60 p-3.5 text-xs leading-relaxed text-muted-foreground">
            <strong>Package scope note:</strong> {industry.scopeNote}
          </p>
        </section>

        <section className="mt-14 border-t border-border pt-12 space-y-6">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Published {industry.name} portfolio examples
          </h2>

          {matchingProjects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
              <p className="text-sm font-medium text-foreground">
                No published {industry.name.toLowerCase()} case studies or concepts yet.
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Get in touch directly via WhatsApp or the project enquiry form to discuss a tailored build for your business.
              </p>
              <div className="mt-5">
                <Button asChild>
                  <Link href={`/?industry=${encodeURIComponent(industry.slug)}#contact`}>
                    Enquire now
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {matchingProjects.map((p) => {
                const img = p.thumbnailUrl || p.coverUrl;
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
                      <Link href={`/projects/${p.slug}`} className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1">
                        View project <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div className="mt-12 pt-8 border-t border-border flex items-center justify-between">
          <Button asChild variant="ghost">
            <Link href="/services">
              <ArrowLeft className="size-4" />
              Back to all services &amp; industries
            </Link>
          </Button>
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline">
            Message on WhatsApp →
          </a>
        </div>
      </div>
    </div>
  );
}
