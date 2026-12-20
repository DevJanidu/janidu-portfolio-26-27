import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check, ChevronRight, MapPin } from "lucide-react";
import { profile } from "@/lib/data";
import { getPublicProjects, getPublicSiteSettings } from "@/lib/cms/queries";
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
  title: "Web Developer in Kandy, Sri Lanka | Custom Websites & Software",
  description:
    "Work directly with Janidu Dhakshitha Yapa at JaniduDev Studio in Kandy, Central Province for custom business websites, Next.js web apps, online booking systems, and business software.",
  path: "/web-development-kandy",
});

const KANDY_FAQS = [
  {
    question: "How do I hire a freelance web developer in Kandy?",
    answer:
      "Share your business goals, key pages or workflow needs, and preferred timeline via the enquiry form or WhatsApp. You receive a free initial discovery review followed by a written proposal detailing scope, deliverables, estimated timeline, revision rounds, and transparent pricing before any commitment.",
  },
  {
    question: "Can we meet or coordinate locally in Kandy and Central Province?",
    answer:
      "Yes. JaniduDev Studio is based in Kandy, Sri Lanka. Discovery and milestone reviews can be handled via WhatsApp, video/voice calls, or scheduled local discussions in the Kandy area depending on project requirements.",
  },
  {
    question: "What types of Kandy businesses do you build websites and systems for?",
    answer:
      "Salons, spas, and bridal studios; guesthouses, tour guides, and hospitality operators; restaurants and cafés; clinics, law practices, and educational or service businesses; as well as retail brands needing catalogs, enquiry portals, or custom management software.",
  },
  {
    question: "How do payments work for local Sri Lankan clients?",
    answer:
      "Standard projects use a 50/50 structure: 50% advance via local bank transfer after accepting the written agreement, and 50% upon written approval prior to public launch. Proper invoices and payment receipts are issued for every payment.",
  },
];

export default async function WebDevelopmentKandyPage() {
  const [projects, settings] = await Promise.all([
    getPublicProjects().catch(() => []),
    getPublicSiteSettings().catch(() => null),
  ]);

  const whatsapp = settings?.publicWhatsapp?.trim() || profile.whatsapp;
  const whatsappHref = formatWhatsappHref(whatsapp) || profile.whatsappHref;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: "Web Development in Kandy", path: "/web-development-kandy" },
  ]);
  const webPageJsonLd = buildWebPageJsonLd({
    path: "/web-development-kandy",
    name: "Web Developer in Kandy, Sri Lanka | JaniduDev Studio",
    description:
      "Freelance website design, custom web applications, booking systems, and business software in Kandy, Central Province, Sri Lanka.",
  });
  const serviceJsonLd = buildServiceJsonLd({
    name: "Freelance Web Development & Custom Software in Kandy",
    description:
      "Custom mobile-first websites, online booking systems, and tailored business management software built in Kandy, Sri Lanka.",
    path: "/web-development-kandy",
    serviceType: "Web design and custom software development",
    areaServed: ["Kandy", "Central Province", "Sri Lanka"],
  });
  const faqJsonLd = buildFaqJsonLd(KANDY_FAQS);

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
            <li aria-current="page" className="font-medium text-foreground">Web Development in Kandy</li>
          </ol>
        </nav>

        <header className="mt-8 max-w-3xl">
          <p className="section-label inline-flex items-center gap-1.5">
            <MapPin className="size-3.5" aria-hidden="true" />
            <span>Kandy, Central Province, Sri Lanka</span>
          </p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Freelance Web Developer &amp; Custom Software in Kandy
          </h1>
          <p className="mt-4 text-body text-muted-foreground sm:text-body-lg">
            JaniduDev Studio is founded and operated by {profile.name} in Kandy, Sri Lanka. I design and engineer fast business websites, e-commerce catalogs, online booking systems, and custom management software, working directly with Kandy businesses without agency handoffs.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/contact">Request a written proposal</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                WhatsApp: {whatsapp}
              </a>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <Link href="/pricing">View pricing</Link>
            </Button>
          </div>
        </header>

        <section className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-7 space-y-4">
            <h2 className="text-xl font-semibold text-foreground">
              Built for how Kandy customers actually search and enquire
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Most local customers and visiting travelers discover Kandy businesses on mobile phones via Google Search, Google Maps, or social links. A slow template or hard-to-read PDF menu costs enquiries immediately.
            </p>
            <ul className="space-y-2.5 text-sm text-foreground/90">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Fast mobile-first Next.js &amp; React pages built for 4G connections</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Clear service menus, package outlines, Google Maps directions, and one-tap WhatsApp or form capture</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Clean local SEO headings, metadata, and structured Schema.org signals</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-7 space-y-4">
            <h2 className="text-xl font-semibold text-foreground">
              Core services available in Kandy
            </h2>
            <ul className="space-y-2.5 text-sm text-foreground/90">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  <Link href="/services/website-development" className="font-medium text-primary hover:underline">
                    Business Websites &amp; Landing Pages
                  </Link>{" "}
                  : Single-page, multi-page, and editorial company websites
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  <Link href="/services/business-software" className="font-medium text-primary hover:underline">
                    Custom Software, Booking &amp; Management Systems
                  </Link>{" "}
                  : Appointment scheduling, CRM, POS/invoicing, and client intake portals
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  <Link href="/industries/e-commerce" className="font-medium text-primary hover:underline">
                    E-Commerce &amp; Product Catalogs
                  </Link>{" "}
                  : Organized product browsing and scoped online order workflows
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  <Link href="/services/creative-services" className="font-medium text-primary hover:underline">
                    Website Redesigns &amp; Creative Assets
                  </Link>{" "}
                  : Modernizing outdated sites plus promotional reels and digital graphics
                </span>
              </li>
            </ul>
          </div>
        </section>

        <section className="mt-12 rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Kandy industries &amp; practical solutions
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Salons, Spas & Bridal", href: "/industries/salon-spa-beauty", desc: "Treatment menus, lookbooks, and appointment request flows." },
              { name: "Tourism & Guesthouses", href: "/industries/tourism-tour-guides", desc: "Itineraries, pickup info, and direct overseas traveler enquiries." },
              { name: "Restaurants & Cafés", href: "/industries/restaurants-catering", desc: "Scannable mobile menus, hours, directions, and catering requests." },
              { name: "Law, Clinics & Consultants", href: "/industries/professional-services", desc: "Credible practice overviews and structured client intake forms." },
              { name: "Retail & Online Orders", href: "/industries/e-commerce", desc: "Clean product catalogs and WhatsApp or checkout order flows." },
              { name: "Custom Operations & ERP", href: "/services/business-software", desc: "Tailored dashboards, billing, staff scheduling, and inventory." },
            ].map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="group rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary/40"
              >
                <h3 className="font-semibold text-foreground group-hover:text-primary">{item.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
              </Link>
            ))}
          </div>
          {projects.length > 0 && (
            <p className="mt-6 text-sm text-muted-foreground">
              Explore {projects.length} published portfolio{" "}
              <Link href="/#work" className="font-medium text-primary hover:underline">
                case studies and design concepts →
              </Link>
            </p>
          )}
        </section>

        <section className="mt-14 border-t border-border pt-12">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Common questions from Kandy businesses
          </h2>
          <div className="mt-6 divide-y divide-border border-y border-border">
            {KANDY_FAQS.map((faq) => (
              <div key={faq.question} className="py-5">
                <h3 className="text-base font-semibold text-foreground sm:text-lg">{faq.question}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8 text-sm">
          <div className="flex flex-wrap gap-4">
            <Link href="/insights/how-to-choose-freelance-web-developer-kandy" className="font-medium text-primary hover:underline inline-flex items-center gap-1">
              Guide: Choosing a web developer in Kandy <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link href="/web-development-sri-lanka" className="text-muted-foreground hover:text-foreground">
              Sri Lanka nationwide services →
            </Link>
          </div>
          <Link href="/about" className="text-muted-foreground hover:text-foreground">
            About {profile.name} →
          </Link>
        </div>
      </div>
    </div>
  );
}
