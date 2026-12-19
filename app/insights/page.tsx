import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, ChevronRight } from "lucide-react";
import { profile } from "@/lib/data";
import { INSIGHTS_ARTICLES } from "@/lib/insights-data";
import { Badge } from "@/components/ui/badge";
import { JsonLd } from "@/components/json-ld";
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
    <div className="pb-24 pt-24 sm:pt-32">
      <div className="container max-w-5xl">
        <JsonLd data={breadcrumbJsonLd} />
        <JsonLd data={collectionJsonLd} />

        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <Link href="/" className="transition-colors hover:text-foreground">Home</Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </li>
            <li aria-current="page" className="font-medium text-foreground">Insights</li>
          </ol>
        </nav>

        <header className="mt-8 max-w-3xl">
          <p className="section-label inline-flex items-center gap-1.5">
            <BookOpen className="size-3.5" aria-hidden="true" />
            <span>Guides &amp; Architecture Notes</span>
          </p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Practical guides for websites &amp; business software in Sri Lanka
          </h1>
          <p className="mt-4 text-body text-muted-foreground sm:text-body-lg">
            Straightforward pricing breakdowns, hiring checklists, and technical comparisons written from first-hand engineering experience by{" "}
            <Link href="/about" className="font-medium text-primary hover:underline">
              {profile.name}
            </Link>
            .
          </p>
        </header>

        <section className="mt-12 grid gap-6 md:grid-cols-2" aria-label="Published articles">
          {INSIGHTS_ARTICLES.map((article) => (
            <article
              key={article.slug}
              className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-card transition-colors hover:border-primary/40 sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline">{article.category}</Badge>
                  <span>{article.readingTime} · Updated {article.updatedAt}</span>
                </div>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-foreground">
                  <Link href={`/insights/${article.slug}`} className="hover:text-primary transition-colors">
                    {article.title}
                  </Link>
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {article.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-border">
                <Link
                  href={`/insights/${article.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  Read guide <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
