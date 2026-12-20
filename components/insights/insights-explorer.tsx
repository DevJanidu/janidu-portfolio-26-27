"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import type { InsightArticle } from "@/lib/insights-data";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function InsightsExplorer({ articles }: { articles: InsightArticle[] }) {
  const categories = useMemo(() => {
    const uniq = Array.from(new Set(articles.map((a) => a.category)));
    return ["All", ...uniq];
  }, [articles]);

  const [activeCategory, setActiveCategory] = useState("All");

  const leadArticle = articles[0];
  const listArticles = useMemo(() => {
    if (activeCategory === "All") return articles.slice(1);
    return articles.filter((a) => a.category === activeCategory);
  }, [articles, activeCategory]);

  return (
    <div className="space-y-8 md:space-y-10">
      {leadArticle && activeCategory === "All" ? (
        <article className="overflow-hidden rounded-2xl bg-[#091C44] p-6 text-white shadow-elevated md:rounded-[24px] md:p-10">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <span className="rounded-full bg-[#38BDF8]/20 px-3 py-1 text-[#93C5FD]">
              Featured Guide &middot; {leadArticle.category}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-300">
              <Clock className="size-3.5" aria-hidden="true" />
              {leadArticle.readingTime}
            </span>
            <span className="text-slate-300">Updated {leadArticle.updatedAt}</span>
          </div>

          <h2 className="type-h2 mt-4 max-w-3xl text-white">
            <Link href={`/insights/${leadArticle.slug}`} className="transition-opacity hover:opacity-90">
              {leadArticle.title}
            </Link>
          </h2>

          <p className="type-lead prose-width mt-3 text-slate-200">
            {leadArticle.description}
          </p>

          <div className="mt-6">
            <Button
              asChild
              size="lg"
              className="h-12 w-full rounded-xl bg-white text-base font-semibold text-foreground hover:bg-slate-100 sm:w-auto"
            >
              <Link href={`/insights/${leadArticle.slug}`}>
                Read full guide
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </article>
      ) : null}

      {categories.length > 2 ? (
        <div
          role="tablist"
          aria-label="Filter insights by topic"
          className="no-scrollbar flex snap-x snap-mandatory items-center gap-2 overflow-x-auto pb-1"
        >
          {categories.map((cat) => {
            const selected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "inline-flex min-h-[44px] shrink-0 snap-start items-center rounded-full border px-4 text-sm font-semibold transition-all active:scale-[0.97]",
                  selected
                    ? "border-primary bg-primary text-white shadow-button"
                    : "border-border bg-white text-slate-700 hover:border-slate-300 hover:text-foreground"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2 md:gap-6">
        {listArticles.map((article, idx) => {
          const ordinal = String(activeCategory === "All" ? idx + 2 : idx + 1).padStart(2, "0");
          return (
            <article
              key={article.slug}
              className="group flex flex-col justify-between rounded-2xl border border-border bg-white p-5 shadow-card transition-all hover:border-primary/40 hover:shadow-elevated md:rounded-[20px] md:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 font-semibold text-primary">
                    <span className="text-slate-600">{ordinal}</span>
                    <span>&middot;</span>
                    <span>{article.category}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {article.readingTime}
                  </span>
                </div>

                <h2 className="type-h3 mt-3.5 text-foreground group-hover:text-primary">
                  <Link href={`/insights/${article.slug}`}>{article.title}</Link>
                </h2>

                <p className="type-body mt-2 line-clamp-3 text-slate-700">
                  {article.description}
                </p>
              </div>

              <div className="mt-5 border-t border-border pt-4">
                <Button asChild size="lg" variant="outline" className="h-12 w-full rounded-xl text-base font-semibold sm:w-auto">
                  <Link href={`/insights/${article.slug}`}>
                    Read guide
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
