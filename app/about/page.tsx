import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check, ChevronRight, ExternalLink, GraduationCap, MapPin } from "lucide-react";
import { profile } from "@/lib/data";
import { getPublicPortfolioStats, getPublicSiteSettings } from "@/lib/cms/queries";
import { formatWhatsappHref } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd, ENTITY_IDS } from "@/lib/seo/schema";

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: `About ${profile.name} | Independent Web Developer in Kandy`,
  description:
    "Meet Janidu Dhakshitha Yapa, BEng (Hons) Software Engineering graduate and founder of JaniduDev Studio in Kandy, Sri Lanka—building custom websites, booking systems, and business software.",
  path: "/about",
  ogType: "profile",
});

export default async function AboutPage() {
  const [stats, settings] = await Promise.all([
    getPublicPortfolioStats().catch(() => null),
    getPublicSiteSettings().catch(() => null),
  ]);

  const email = settings?.publicEmail?.trim() || profile.email;
  const whatsapp = settings?.publicWhatsapp?.trim() || profile.whatsapp;
  const whatsappHref = formatWhatsappHref(whatsapp) || profile.whatsappHref;
  const linkedin = settings?.linkedinUrl?.trim() || profile.socials.linkedin;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ]);
  const aboutPageJsonLd = buildWebPageJsonLd({
    path: "/about",
    type: "AboutPage",
    name: `About ${profile.name} & ${profile.publicName}`,
    description:
      "Verified founder background, qualifications, engineering stack, and workflow of JaniduDev Studio in Kandy, Sri Lanka.",
    mainEntityId: ENTITY_IDS.founder,
  });

  return (
    <div className="pb-24 pt-24 sm:pt-32">
      <div className="container max-w-5xl">
        <JsonLd data={breadcrumbJsonLd} />
        <JsonLd data={aboutPageJsonLd} />

        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <Link href="/" className="transition-colors hover:text-foreground">Home</Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </li>
            <li aria-current="page" className="font-medium text-foreground">About</li>
          </ol>
        </nav>

        <header className="mt-8 max-w-3xl">
          <p className="section-label">Founder &amp; Studio · {profile.location}</p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            About {profile.name} &amp; {profile.publicName}
          </h1>
          <p className="mt-4 text-body text-muted-foreground sm:text-body-lg">
            {profile.aboutParagraph}
          </p>
        </header>

        <section className="mt-10 grid gap-5 sm:grid-cols-2" aria-label="Verified credentials and location">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
              <GraduationCap className="size-4" aria-hidden="true" />
              <span>Education &amp; Engineering Background</span>
            </div>
            <h2 className="mt-2 text-xl font-semibold text-foreground">
              {profile.education.degree}
            </h2>
            <p className="mt-1 text-sm font-medium text-foreground/80">
              {profile.education.institution}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {profile.experienceLine}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
              <MapPin className="size-4" aria-hidden="true" />
              <span>Studio Base &amp; Markets</span>
            </div>
            <h2 className="mt-2 text-xl font-semibold text-foreground">
              Based in {profile.location}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Collaborating directly with businesses in Kandy, Colombo, and across Sri Lanka—as well as remote clients in Australia, the United States, and the United Kingdom.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium">
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                Verified LinkedIn <ExternalLink className="size-3" aria-hidden="true" />
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                WhatsApp: {whatsapp}
              </a>
              <a href={`mailto:${email}`} className="text-primary hover:underline">
                {email}
              </a>
            </div>
          </div>
        </section>

        <section className="mt-12 rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Core Technologies &amp; Engineering Stack
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Modern full-stack tools chosen for mobile speed, maintainability, security, and search crawlability.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm text-foreground">
            {profile.coreTechnologies.map((tech) => (
              <li
                key={tech}
                className="flex items-center gap-2 rounded-lg border border-border bg-background px-3.5 py-2.5 font-medium"
              >
                <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{tech}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12 grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-7 space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              Why clients work directly with {profile.firstName}
            </h2>
            <ul className="space-y-2.5 text-sm text-muted-foreground leading-relaxed">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>No sales handoffs or junior outsourcing—one software engineer owns discovery, UI, backend, and launch.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Clear written proposals defining deliverables, timeline estimates, revision rounds, and separate domain/hosting costs.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>30-day after-launch warranty for agreed-scope bug fixes plus straightforward milestone refund terms.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-7 space-y-4">
            <h2 className="text-xl font-semibold text-foreground">
              Explore Services &amp; Published Work
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {stats && stats.totalPublishedProjects > 0
                ? `Browse ${stats.totalPublishedProjects} published portfolio entries across ${stats.publishedCategoryCount} categories, or explore dedicated service details.`
                : "Explore core services, local Kandy and Sri Lanka solutions, transparent regional packages, and practical guides."}
            </p>
            <div className="flex flex-col gap-2 text-sm font-medium text-primary">
              <Link href="/services" className="inline-flex items-center gap-1.5 hover:underline">
                Services &amp; Industries <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Link href="/web-development-kandy" className="inline-flex items-center gap-1.5 hover:underline">
                Web Development in Kandy <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Link href="/web-development-sri-lanka" className="inline-flex items-center gap-1.5 hover:underline">
                Web Development in Sri Lanka <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Link href="/pricing" className="inline-flex items-center gap-1.5 hover:underline">
                Regional Website Packages <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Link href="/insights" className="inline-flex items-center gap-1.5 hover:underline">
                Guides &amp; Cost Breakdowns <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <div className="mt-14 rounded-2xl border border-border bg-surface p-6 sm:p-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Have a website or custom software project in mind?
            </h2>
            <p className="mt-2 text-body text-muted-foreground">
              Send your goals for a clear written scope and timeline—no obligation.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/contact">Start a project</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/#work">View portfolio</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
