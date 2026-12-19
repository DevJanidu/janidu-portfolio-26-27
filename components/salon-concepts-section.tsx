import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { PublicProject } from "@/lib/cms/queries";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EnquireDesignButton } from "@/components/enquire-design-button";

export function SalonConceptsSection({ concepts }: { concepts: PublicProject[] }) {
  if (concepts.length === 0) return null;

  const featured = concepts.slice(0, 3);

  return (
    <section id="concepts" className="scroll-mt-20 border-y border-border bg-surface py-20 sm:py-28">
      <div className="container">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            label="Design concepts"
            title="Explore interactive website design concepts"
            description="Original design concepts built by JaniduDev Studio to illustrate layouts, service menus, and booking flows. Every build is customized to your brand."
          />
          <div className="shrink-0">
            <Link
              href="/salon-concepts"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-black/15 bg-[#CCFF00] px-6 text-[15px] font-semibold text-black shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#D8FF33]"
            >
              Browse all {concepts.length} {concepts.length === 1 ? "concept" : "concepts"}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-12 divide-y divide-border border-t border-border">
          {featured.map((concept) => {
            const img = concept.thumbnailUrl || concept.coverUrl;
            const external = concept.demoUrl || concept.liveUrl;
            return (
              <article key={concept.id} className="grid items-center gap-8 py-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
                <Link
                  href={`/projects/${concept.slug}`}
                  className="group block overflow-hidden rounded-lg border border-border bg-background shadow-card"
                >
                  <div className="relative aspect-[16/9] w-full bg-neutral-900">
                    {img ? (
                      <img src={img} alt={concept.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">Preview</div>
                    )}
                  </div>
                </Link>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="accent">Design Concept</Badge>
                    {concept.categoryName && <Badge variant="outline">{concept.categoryName}</Badge>}
                  </div>
                  <h3 className="mt-3.5 text-2xl font-semibold tracking-tight text-foreground">
                    <Link href={`/projects/${concept.slug}`} className="hover:text-primary transition-colors">
                      {concept.title}
                    </Link>
                  </h3>
                  {concept.shortDescription && (
                    <p className="mt-3 text-body text-foreground/90">{concept.shortDescription}</p>
                  )}
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <EnquireDesignButton conceptSlug={concept.slug} conceptTitle={concept.title} />
                    {external && (
                      <Button asChild variant="outline">
                        <a href={external} target="_blank" rel="noopener noreferrer">
                          Open demo
                          <ArrowUpRight className="size-4" aria-hidden="true" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
