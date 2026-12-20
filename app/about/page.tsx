import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Check,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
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
    "Meet Janidu Dhakshitha Yapa, BEng (Hons) Software Engineering graduate and founder of JaniduDev Studio in Kandy, Sri Lanka, building custom websites, booking systems, and business software.",
  path: "/about",
  ogType: "profile",
});

const exploreTiles = [
  { href: "/services", title: "Services & Industries", subtitle: "Full capabilities" },
  { href: "/web-development-kandy", title: "Kandy studio", subtitle: "Local website services" },
  { href: "/web-development-sri-lanka", title: "Sri Lanka", subtitle: "Nationwide delivery" },
  { href: "/pricing", title: "Packages & Pricing", subtitle: "Clear one-time scoping" },
  { href: "/insights", title: "Practical Guides", subtitle: "Costs & hiring checklists" },
];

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
    <div>
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={aboutPageJsonLd} />

      {/* Dark Navy Founder Dossier Hero */}
      <section className="bg-[#091C44] pb-10 pt-6 text-white md:pb-16 md:pt-10">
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
                About
              </li>
            </ol>
          </nav>

          <header className="mt-5 max-w-3xl">
            <div className="inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-2.5 pr-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white p-1.5">
                <Image
                  src="/logo-ribbon.png"
                  alt={`${profile.publicName} studio emblem`}
                  width={40}
                  height={28}
                  className="h-6 w-auto object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#93C5FD]">
                  Founder &amp; Studio
                </p>
                <p className="text-sm font-medium text-white">{profile.location}</p>
              </div>
            </div>

            <h1 className="type-display mt-5 text-white">
              About {profile.name} &amp; {profile.publicName}
            </h1>
            <p className="type-lead prose-width mt-4 text-slate-200">
              {profile.aboutParagraph}
            </p>

            <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold text-slate-100">
              <span className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5">
                {profile.education.degree}
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5">
                {profile.education.institution}
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5">
                Languages: {profile.languages.join(" & ")}
              </span>
            </div>
          </header>
        </div>
      </section>

      {/* Verified Credentials & Direct Channels */}
      <section className="section-pad bg-background" aria-label="Verified credentials and location">
        <div className="container">
          <div className="grid gap-5 md:grid-cols-2 md:gap-6">
            <div className="rounded-2xl border border-border bg-white p-5 shadow-card md:rounded-[20px] md:p-7">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-primary">
                <GraduationCap className="size-4" aria-hidden="true" />
                <span>Education &amp; Engineering Background</span>
              </div>
              <h2 className="type-h3 mt-2.5 text-foreground">
                {profile.education.degree}
              </h2>
              <p className="type-small mt-1 font-semibold text-slate-700">
                {profile.education.institution}
              </p>
              <p className="type-body prose-width mt-3 text-slate-700">
                {profile.experienceLine}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-white p-5 shadow-card md:rounded-[20px] md:p-7">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-primary">
                <MapPin className="size-4" aria-hidden="true" />
                <span>Studio Base &amp; Markets</span>
              </div>
              <h2 className="type-h3 mt-2.5 text-foreground">
                Based in {profile.location}
              </h2>
              <p className="type-body prose-width mt-2 text-slate-700">
                Collaborating directly with businesses in Kandy, Colombo, and across Sri Lanka, as well as remote clients in Australia, the United States, and the United Kingdom.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#15803D] px-4 text-sm font-semibold text-white hover:bg-[#166534]"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  <span>WhatsApp: {whatsapp}</span>
                </a>
                <a
                  href={`mailto:${email}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-[#FAF9F6] px-4 text-sm font-semibold text-foreground hover:border-primary/40 hover:text-primary"
                >
                  <Mail className="size-4 text-primary" aria-hidden="true" />
                  <span>{email}</span>
                </a>
                <a
                  href={linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-[#FAF9F6] px-4 text-sm font-semibold text-primary hover:border-primary/40"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Engineering Stack & Direct Collaboration Promise */}
      <section className="section-pad border-t border-border bg-white">
        <div className="container space-y-10">
          <div>
            <p className="section-label">Engineering Stack</p>
            <h2 className="type-h2 mt-2 text-foreground">
              Core technologies &amp; architecture
            </h2>
            <p className="type-lead prose-width mt-2 text-slate-700">
              Modern full-stack tools chosen for mobile speed, maintainability, security, and search crawlability.
            </p>
            <ul className="mt-6 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 lg:grid-cols-4">
              {profile.coreTechnologies.map((tech) => (
                <li
                  key={tech}
                  className="flex min-h-[48px] items-center gap-2.5 rounded-xl border border-border bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-foreground"
                >
                  <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{tech}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-[#FAF9F6] p-5 md:rounded-[20px] md:p-7">
            <h2 className="type-h3 text-foreground">
              Why clients work directly with {profile.firstName}
            </h2>
            <ul className="mt-4 grid gap-3 text-base text-slate-700 md:grid-cols-3 md:gap-6">
              <li className="flex items-start gap-2.5">
                <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>No sales handoffs or junior outsourcing: one software engineer owns discovery, UI, backend, and launch.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Clear written proposals defining deliverables, timeline estimates, revision rounds, and separate domain/hosting costs.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>30-day after-launch warranty for agreed-scope bug fixes plus straightforward milestone refund terms.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Explore Tiles on Brand Blue Tint */}
      <section className="section-pad border-t border-slate-200/70 bg-[#F2F6FC]">
        <div className="container">
          <div className="max-w-2xl">
            <p className="section-label">Explore Further</p>
            <h2 className="type-h2 mt-2 text-foreground">
              Services, pricing &amp; published work
            </h2>
            <p className="type-lead prose-width mt-2 text-slate-700">
              {stats && stats.totalPublishedProjects > 0
                ? `Browse ${stats.totalPublishedProjects} published portfolio entries across ${stats.publishedCategoryCount} categories, or explore dedicated service pages.`
                : "Explore core services, local Kandy and Sri Lanka solutions, transparent regional packages, and practical guides."}
            </p>
          </div>

          <div className="mt-7 grid auto-rows-fr grid-cols-1 gap-3 min-[360px]:grid-cols-2 lg:grid-cols-3">
            {exploreTiles.map((tile) => (
              <Link
                key={tile.href}
                href={tile.href}
                className="group flex min-h-[64px] items-center justify-between rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-card transition-all hover:border-primary/40 hover:shadow-elevated active:scale-[0.98]"
              >
                <div>
                  <p className="text-base font-bold text-foreground group-hover:text-primary">
                    {tile.title}
                  </p>
                  <p className="text-xs text-slate-600">{tile.subtitle}</p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-col justify-between gap-6 rounded-2xl bg-[#091C44] p-6 text-white shadow-elevated md:flex-row md:items-center md:rounded-[20px] md:p-8">
            <div className="max-w-xl">
              <h2 className="type-h2 text-white">
                Have a website or custom software project in mind?
              </h2>
              <p className="type-body prose-width mt-2 text-slate-200">
                Send your goals for a clear written scope and timeline, with no obligation.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
              <Button asChild size="lg" className="h-12 w-full rounded-xl bg-white text-base font-semibold text-foreground hover:bg-slate-100 sm:w-auto">
                <Link href="/contact">Start a project</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 w-full rounded-xl border-white/35 bg-white/10 text-base font-semibold text-white hover:bg-white/20 sm:w-auto">
                <Link href="/#work">View portfolio</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
