import Link from "next/link";
import type { Metadata } from "next";
import { BookOpen, ChevronRight } from "lucide-react";
import { profile } from "@/lib/data";
import { INSIGHTS_ARTICLES } from "@/lib/insights-data";
import { InsightsExplorer } from "@/components/insights/insights-explorer";
import { JsonLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo/schema";

export const metadata: Metadata = buildPageMetadata({
  title: "Insights & Practical Guides for Sri Lankan Businesses",
  description:
    "Original, practical guides by JaniduDev Studio covering website development costs in Sri Lanka, hiring a freelance web developer in Kandy, and Next.js vs WordPress architecture.",
  path: "/insights",
});

export default function InsightsIndexPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Insights", path: "/insights" },
  ]);
  const collectionJsonLd = buildWebPageJsonLd({
    path: "/insights",
    type: "CollectionPage",
    name: `Insights & Guides | ${profile.publicName}`,
    description:
      "Practical guides on website costs, hiring developers in Kandy & Sri Lanka, and modern full-stack architecture.",
  });

  return (
    <div>
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={collectionJsonLd} />

      <section className="border-b border-slate-200/70 bg-[#F2F6FC] pb-8 pt-6 md:pb-12 md:pt-10">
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
                Insights
              </li>
            </ol>
          </nav>

          <header className="mt-4 max-w-3xl">
            <p className="section-label inline-flex items-center gap-1.5">
              <BookOpen className="size-3.5" aria-hidden="true" />
              <span>Guides &amp; Architecture Notes</span>
            </p>
            <h1 className="type-display mt-2 text-foreground">
              Practical guides for websites &amp; business software in Sri Lanka
            </h1>
            <p className="type-lead prose-width mt-3 text-slate-700">
              Straightforward pricing breakdowns, hiring checklists, and technical comparisons written from first-hand engineering experience by{" "}
              <Link href="/about" className="font-semibold text-primary hover:underline">
                {profile.name}
              </Link>
              .
            </p>
          </header>
        </div>
      </section>

      <section className="section-pad bg-background" aria-label="Published guides">
        <div className="container">
          <InsightsExplorer articles={INSIGHTS_ARTICLES} />
        </div>
      </section>

      <section className="section-pad border-t border-border bg-white">
        <div className="container">
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-[#FAF9F6] p-6 md:flex-row md:items-center md:rounded-[20px] md:p-8">
            <div className="max-w-xl">
              <h2 className="type-h2 text-foreground">
                Need scoping tailored to your business?
              </h2>
              <p className="type-body prose-width mt-2 text-slate-700">
                Compare regional packages or tell me what you need built for a clear written proposal.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
              <Button asChild size="lg" className="h-12 w-full rounded-xl text-base font-semibold sm:w-auto">
                <Link href="/#contact">Start a project</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 w-full rounded-xl text-base font-semibold sm:w-auto">
                <Link href="/pricing">Explore pricing</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
