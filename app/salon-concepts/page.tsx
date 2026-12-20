import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { profile, siteUrl } from "@/lib/data";
import { getPublicProjects } from "@/lib/cms/queries";
import { SalonConceptsGallery } from "@/components/salon-concepts-gallery";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/json-ld";

export const revalidate = 60;

const url = `${siteUrl}/salon-concepts`;

export async function generateMetadata(): Promise<Metadata> {
  const all = await getPublicProjects();
  const concepts = all.filter((p) => p.classification !== "client_work");
  const title = `Website Design Concepts | ${profile.publicName}`;
  const description =
    concepts.length > 0
      ? `Explore ${concepts.length} published website design ${concepts.length === 1 ? "concept" : "concepts"} by ${profile.publicName}.`
      : `Explore original website design concepts built by ${profile.publicName}.`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title, description, siteName: profile.publicName },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SalonConceptsPage() {
  const allProjects = await getPublicProjects();
  const concepts = allProjects.filter((p) => p.classification !== "client_work");

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Design concepts", item: url },
    ],
  };

  return (
    <div className="pb-24 pt-24 sm:pt-32">
      <div className="container">
        <JsonLd data={breadcrumbJsonLd} />

        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <Link href="/" className="transition-colors hover:text-foreground">Home</Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </li>
            <li aria-current="page" className="font-medium text-foreground">Design concepts</li>
          </ol>
        </nav>

        <header className="mt-8 max-w-3xl">
          <p className="section-label">Portfolio &middot; Design concepts</p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Website design concepts
          </h1>
          <p className="mt-4 text-body text-muted-foreground sm:text-body-lg">
            {concepts.length > 0
              ? `Browse ${concepts.length} published design ${concepts.length === 1 ? "concept" : "concepts"} created by ${profile.publicName} to illustrate layout, service menus, and booking flows. These are original concepts, not third-party client commissions.`
              : `Original design concepts created by ${profile.publicName} are curated dynamically through the studio portfolio.`}
          </p>
        </header>

        <section className="mt-12" aria-label="Published website design concepts">
          <SalonConceptsGallery concepts={concepts} />
        </section>

        <section className="mt-16 rounded-lg border border-border bg-surface p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Have a specific website style in mind?
              </h2>
              <p className="mt-2 text-body text-muted-foreground">
                Share your business details and goals to receive a clear written proposal covering scope, timeline, and fixed pricing.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/#contact">Start a project</Link>
              </Button>
              <Button asChild size="lg" variant="ghost">
                <Link href="/#work">
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Back to homepage
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
