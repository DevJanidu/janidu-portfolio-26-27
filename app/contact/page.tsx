import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { profile } from "@/lib/data";
import { getPublicProjects } from "@/lib/cms/queries";
import { Contact } from "@/components/contact";
import { JsonLd } from "@/components/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo/schema";

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: "Contact & Request a Quotation",
  description:
    "Contact JaniduDev Studio in Kandy, Sri Lanka via email, WhatsApp, or the project enquiry form for custom websites, booking systems, and business software.",
  path: "/contact",
});

export default async function ContactPage() {
  const publishedProjects = await getPublicProjects().catch(() => []);
  const projectOptions = publishedProjects.map((p) => ({
    slug: p.slug,
    title: p.title,
    thumbnailUrl: p.thumbnailUrl || p.coverUrl,
  }));

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ]);
  const contactPageJsonLd = buildWebPageJsonLd({
    path: "/contact",
    type: "ContactPage",
    name: `Contact ${profile.publicName}`,
    description:
      "Request a written website or custom software quotation from JaniduDev Studio in Kandy, Sri Lanka.",
  });

  return (
    <div className="pt-24 sm:pt-32">
      <div className="container max-w-6xl pb-6">
        <JsonLd data={breadcrumbJsonLd} />
        <JsonLd data={contactPageJsonLd} />

        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <Link href="/" className="transition-colors hover:text-foreground">Home</Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </li>
            <li aria-current="page" className="font-medium text-foreground">Contact</li>
          </ol>
        </nav>

        <header className="mt-8 max-w-3xl">
          <p className="section-label">Direct Contact · {profile.location}</p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Request a written website or software proposal
          </h1>
          <p className="mt-4 text-body text-muted-foreground sm:text-body-lg">
            Reach out directly to {profile.name} via the form below, email, or WhatsApp. You will receive a clear written scope, timeline estimate, and quotation without agency handoffs.
          </p>
        </header>
      </div>

      <Contact availableProjects={projectOptions} />
    </div>
  );
}
