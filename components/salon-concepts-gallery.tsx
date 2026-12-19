"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PublicProject } from "@/lib/cms/queries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EnquireDesignButton } from "@/components/enquire-design-button";

export function SalonConceptsGallery({ concepts }: { concepts: PublicProject[] }) {
  if (concepts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center sm:p-14">
        <h2 className="text-xl font-semibold text-foreground">No published design concepts yet</h2>
        <p className="mx-auto mt-2 max-w-lg text-body text-muted-foreground">
          Design concepts published through the studio dashboard will appear here automatically. Reach out directly to discuss your website requirements.
        </p>
        <div className="mt-6">
          <Button asChild size="lg">
            <Link href="/#contact">Start a project</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      {concepts.map((concept) => {
        const img = concept.thumbnailUrl || concept.coverUrl;
        const externalUrl = concept.demoUrl || concept.liveUrl;
        return (
          <article key={concept.id} className="content-auto flex flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-card">
            <Link
              href={`/projects/${concept.slug}`}
              className="group relative block aspect-[16/9] w-full overflow-hidden border-b border-border bg-neutral-900"
            >
              {img ? (
                <img
                  src={img}
                  alt={concept.title}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.015]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">Preview</div>
              )}
            </Link>

            <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent">Design Concept</Badge>
                  {concept.categoryName && <Badge variant="outline">{concept.categoryName}</Badge>}
                </div>

                <h2 className="mt-3.5 text-2xl font-semibold tracking-tight text-foreground">
                  <Link href={`/projects/${concept.slug}`} className="hover:text-primary transition-colors">
                    {concept.title}
                  </Link>
                </h2>

                {concept.shortDescription && (
                  <p className="mt-2.5 text-body text-foreground/90">{concept.shortDescription}</p>
                )}

                {concept.palette && (
                  <p className="mt-2.5 text-xs font-medium text-muted-foreground">Palette: {concept.palette}</p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
                <EnquireDesignButton conceptSlug={concept.slug} conceptTitle={concept.title} />
                {externalUrl && (
                  <Button asChild variant="outline">
                    <a href={externalUrl} target="_blank" rel="noopener noreferrer">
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
  );
}
