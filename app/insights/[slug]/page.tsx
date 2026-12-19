import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Check, ChevronRight } from "lucide-react";
import { profile } from "@/lib/data";
import { getInsightBySlug, INSIGHTS_ARTICLES } from "@/lib/insights-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
} from "@/lib/seo/schema";

export function generateStaticParams() {
  return INSIGHTS_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getInsightBySlug(slug);
  if (!article) return { title: "Guide Not Found" };

  return buildPageMetadata({
    title: article.title,
    description: article.description,
    path: `/insights/${article.slug}`,
    ogType: "article",
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
  });
}

export default async function InsightArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getInsightBySlug(slug);
  if (!article) notFound();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Insights", path: "/insights" },
    { name: article.title, path: `/insights/${article.slug}` },
  ]);
  const articleJsonLd = buildArticleJsonLd({
    title: article.title,
    description: article.description,
    path: `/insights/${article.slug}`,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    keywords: article.keywords,
  });
  const faqJsonLd = buildFaqJsonLd(article.faqs);

  return (
    <article className="pb-24 pt-24 sm:pt-32">
      <div className="container max-w-3xl">
        <JsonLd data={breadcrumbJsonLd} />
        <JsonLd data={articleJsonLd} />
        {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}

        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <Link href="/" className="hover:text-foreground">Home</Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </li>
            <li className="flex items-center gap-1.5">
              <Link href="/insights" className="hover:text-foreground">Insights</Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </li>
            <li aria-current="page" className="font-medium text-foreground line-clamp-1">
              {article.category}
            </li>
          </ol>
        </nav>

        <header className="mt-8 border-b border-border pb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="outline">{article.category}</Badge>
            <span>{article.readingTime}</span>
            <span>·</span>
            <span>Published {article.publishedAt}</span>
            {article.updatedAt !== article.publishedAt && (
              <>
                <span>·</span>
                <span>Updated {article.updatedAt}</span>
              </>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {article.title}
          </h1>

          <p className="mt-4 text-sm text-muted-foreground">
            By{" "}
            <Link href="/about" className="font-medium text-foreground hover:text-primary hover:underline">
              {profile.name}
            </Link>{" "}
            ({profile.education.degree}) · {profile.publicName}, {profile.location}
          </p>
        </header>

        <section
          aria-label="Direct summary"
          className="mt-8 rounded-2xl border border-primary/25 bg-surface p-6 shadow-card"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">
            Quick Summary
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-foreground">
            {article.directAnswer}
          </p>
        </section>

        <div className="mt-10 space-y-10">
          {article.sections.map((section) => (
            <section key={section.id} id={section.id} className="space-y-4">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                {section.heading}
              </h2>

              {section.paragraphs.map((p, idx) => (
                <p key={idx} className="text-[16px] leading-relaxed text-foreground/90">
                  {p}
                </p>
              ))}

              {section.bullets && (
                <ul className="space-y-2.5 text-[15px] leading-relaxed text-foreground/90">
                  {section.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.table && (
                <div className="overflow-x-auto rounded-xl border border-border bg-surface">
                  <table className="w-full text-left text-sm">
                    {section.table.caption && (
                      <caption className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground border-b border-border bg-secondary/40">
                        {section.table.caption}
                      </caption>
                    )}
                    <thead className="border-b border-border bg-secondary/60 text-xs uppercase tracking-wider text-foreground">
                      <tr>
                        {section.table.headers.map((h) => (
                          <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {section.table.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={cIdx === 0 ? "px-4 py-3 font-medium text-foreground" : "px-4 py-3 text-muted-foreground"}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </div>

        {article.faqs.length > 0 && (
          <section className="mt-12 border-t border-border pt-10">
            <h2 className="text-xl font-semibold text-foreground">Key Questions Answered</h2>
            <div className="mt-4 divide-y divide-border border-y border-border">
              {article.faqs.map((f) => (
                <div key={f.question} className="py-4">
                  <h3 className="text-base font-semibold text-foreground">{f.question}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-12 rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Related Resources &amp; Next Steps</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {article.relatedLinks.map((lnk) => (
              <Link
                key={lnk.href}
                href={lnk.href}
                className="group rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary/40"
              >
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary group-hover:underline">
                  {lnk.label} <ArrowRight className="size-3.5" aria-hidden="true" />
                </span>
                <p className="mt-1 text-xs text-muted-foreground">{lnk.note}</p>
              </Link>
            ))}
          </div>
          <div className="pt-2 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/contact">Request a written proposal</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/insights">
                <ArrowLeft className="size-4" aria-hidden="true" /> All guides
              </Link>
            </Button>
          </div>
        </section>
      </div>
    </article>
  );
}
