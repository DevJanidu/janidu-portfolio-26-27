import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check, ChevronRight, Globe } from "lucide-react";
import { profile } from "@/lib/data";
import { getPublicSiteSettings } from "@/lib/cms/queries";
import { formatWhatsappHref } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
  buildWebPageJsonLd,
} from "@/lib/seo/schema";

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: "Freelance Web Developer & Custom Software Sri Lanka",
  description:
    "Independent Next.js, React, and full-stack software developer serving businesses across Sri Lanka for custom business websites, booking platforms, CRM, and management systems with transparent project scoping.",
  path: "/web-development-sri-lanka",
});

const SL_FAQS = [
  {
    question: "Do you work with clients outside Kandy, such as Colombo, Galle, or Negombo?",
    answer:
      "Yes. While JaniduDev Studio is based in Kandy, most Sri Lankan projects are delivered smoothly via structured online discovery, private staging preview links, WhatsApp/call check-ins, and local bank transfer milestones.",
  },
  {
    question: "How much does a business website cost in Sri Lanka?",
    answer:
      "Development costs depend on scope, ranging from focused single-page landing sites to multi-page business websites, e-commerce catalogs, and custom booking or management software. Read our detailed Sri Lankan cost guide or request a written quotation tailored to your exact requirements.",
  },
  {
    question: "Why build with Next.js and React instead of an off-the-shelf template?",
    answer:
      "Next.js and React deliver fast mobile loading, clean server-rendered HTML for Google and AI search, zero bloated third-party plugin maintenance, and complete flexibility when your business needs custom booking, CRM, or operational workflows.",
  },
  {
    question: "Who owns the domain name and business data?",
    answer:
      "Your business content, customer records, and domain registration belong to you. Domain and hosting fees are separated clearly from development fees so you never face hidden renewal markups.",
  },
];

export default async function WebDevelopmentSriLankaPage() {
  const settings = await getPublicSiteSettings().catch(() => null);
  const whatsapp = settings?.publicWhatsapp?.trim() || profile.whatsapp;
  const whatsappHref = formatWhatsappHref(whatsapp) || profile.whatsappHref;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: "Web Development in Sri Lanka", path: "/web-development-sri-lanka" },
  ]);
  const webPageJsonLd = buildWebPageJsonLd({
    path: "/web-development-sri-lanka",
    name: "Freelance Web Developer & Custom Software Sri Lanka | JaniduDev Studio",
    description:
      "Nationwide Next.js, React, and custom business software development across Sri Lanka.",
  });
  const serviceJsonLd = buildServiceJsonLd({
    name: "Freelance Web & Software Development Across Sri Lanka",
    description:
      "Custom websites, e-commerce, online booking systems, CRM, and business management software engineered with Next.js, React, and PostgreSQL for Sri Lankan companies.",
    path: "/web-development-sri-lanka",
    serviceType: "Full-stack web and software development",
    areaServed: ["LK"],
  });
  const faqJsonLd = buildFaqJsonLd(SL_FAQS);

  return (
    <div className="pb-24 pt-24 sm:pt-32">
      <div className="container max-w-5xl">
        <JsonLd data={breadcrumbJsonLd} />
        <JsonLd data={webPageJsonLd} />
        <JsonLd data={serviceJsonLd} />
        {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}

        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <Link href="/" className="transition-colors hover:text-foreground">Home</Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </li>
            <li className="flex items-center gap-1.5">
              <Link href="/services" className="transition-colors hover:text-foreground">Services</Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </li>
            <li aria-current="page" className="font-medium text-foreground">Web Development Sri Lanka</li>
          </ol>
        </nav>

        <header className="mt-8 max-w-3xl">
          <p className="section-label inline-flex items-center gap-1.5">
            <Globe className="size-3.5" aria-hidden="true" />
            <span>Islandwide Sri Lanka · Remote &amp; Direct Collaboration</span>
          </p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Freelance Web Developer &amp; Custom Software in Sri Lanka
          </h1>
          <p className="mt-4 text-body text-muted-foreground sm:text-body-lg">
            Whether your company operates in Colombo, Kandy, Galle, Kurunegala, or serves Sri Lankan diaspora customers abroad, JaniduDev Studio engineers reliable Next.js websites, booking platforms, and custom business software directly, without agency layers.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/contact">Get a written quotation</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/pricing">View packages &amp; pricing</Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                WhatsApp: {whatsapp}
              </a>
            </Button>
          </div>
        </header>

        <section className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-7 space-y-4">
            <h2 className="text-xl font-semibold text-foreground">
              Full-stack Next.js, React &amp; custom software engineering
            </h2>
            <ul className="space-y-2.5 text-sm text-foreground/90">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Custom Next.js &amp; React websites tuned for mobile Core Web Vitals and SEO</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Online booking, scheduling, and client intake workflows built in TypeScript &amp; PostgreSQL</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>CRM, digital invoicing, and role-based business management dashboards</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Website redesigns replacing sluggish legacy themes with clean modern code</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-7 space-y-4">
            <h2 className="text-xl font-semibold text-foreground">
              Transparent commercial terms &amp; remote workflow
            </h2>
            <ul className="space-y-2.5 text-sm text-muted-foreground leading-relaxed">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Written scope, milestone dates, and included revision rounds agreed before any advance payment</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Private preview link to test desktop &amp; mobile responsiveness before launch</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Local bank transfer support with formal invoices &amp; payment receipts</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>30-day post-launch warranty and published milestone cancellation/refund rules</span>
              </li>
            </ul>
          </div>
        </section>

        <section className="mt-12 rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Helpful Sri Lankan buyer guides
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Link
              href="/insights/website-development-cost-sri-lanka"
              className="group rounded-xl border border-border bg-background p-5 transition-colors hover:border-primary/40"
            >
              <h3 className="font-semibold text-foreground group-hover:text-primary">
                Website Cost in Sri Lanka
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Realistic pricing tiers for single-page sites, business websites, e-commerce, and custom apps.
              </p>
            </Link>
            <Link
              href="/insights/freelancer-vs-web-development-company-sri-lanka"
              className="group rounded-xl border border-border bg-background p-5 transition-colors hover:border-primary/40"
            >
              <h3 className="font-semibold text-foreground group-hover:text-primary">
                Freelancer vs. Web Agency
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                When to hire an independent developer vs. a multi-person agency in Sri Lanka.
              </p>
            </Link>
            <Link
              href="/insights/nextjs-vs-wordpress-sri-lanka-businesses"
              className="group rounded-xl border border-border bg-background p-5 transition-colors hover:border-primary/40"
            >
              <h3 className="font-semibold text-foreground group-hover:text-primary">
                Next.js vs. WordPress
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Speed, security, SEO, and long-term maintenance tradeoffs explained plainly.
              </p>
            </Link>
          </div>
        </section>

        <section className="mt-14 border-t border-border pt-12">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Frequently asked questions in Sri Lanka
          </h2>
          <div className="mt-6 divide-y divide-border border-y border-border">
            {SL_FAQS.map((faq) => (
              <div key={faq.question} className="py-5">
                <h3 className="text-base font-semibold text-foreground sm:text-lg">{faq.question}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8 text-sm">
          <Link href="/web-development-kandy" className="font-medium text-primary hover:underline inline-flex items-center gap-1">
            Local page: Web Development in Kandy <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
          <Link href="/services/business-software" className="text-muted-foreground hover:text-foreground">
            Explore Business Software Solutions →
          </Link>
        </div>
      </div>
    </div>
  );
}
