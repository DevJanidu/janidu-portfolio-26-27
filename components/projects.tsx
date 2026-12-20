"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, FolderOpen, Play } from "lucide-react";
import type { PublicProject } from "@/lib/cms/queries";
import { getProjectClassificationLabel } from "@/lib/validation/project";
import { LIVE_PREVIEW_SELECT_EVENT } from "@/components/live-project-showcase";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/smart-image";
import { WorkErpVideoShowcase } from "@/components/work-erp-video-showcase";

function openInLiveScreen(slug: string) {
  window.dispatchEvent(new CustomEvent(LIVE_PREVIEW_SELECT_EVENT, { detail: { slug } }));
}

function getExternalInfo(project: PublicProject): { url: string; label: string } | null {
  if (project.liveUrl) return { url: project.liveUrl, label: "Live site" };
  if (project.demoUrl) return { url: project.demoUrl, label: "Open demo" };
  return null;
}

function WideProjectFeature({ project }: { project: PublicProject }) {
  const external = getExternalInfo(project);
  const imgUrl = project.thumbnailUrl || project.coverUrl;
  const isCaseStudy = project.classification === "client_work";
  const badgeLabel = getProjectClassificationLabel(project.classification);
  const canEmbed = project.showInLiveShowcase && Boolean(project.demoUrl || project.liveUrl);

  return (
    <article className="overflow-hidden rounded-lg border border-border bg-surface shadow-card">
      <div className="grid lg:grid-cols-[1.26fr_0.74fr]">
        <div className="relative aspect-[16/9] overflow-hidden border-b border-border bg-neutral-900 lg:aspect-auto lg:min-h-[380px] lg:border-b-0 lg:border-r">
          <div className="pointer-events-none absolute left-3.5 top-3.5 z-10 flex flex-wrap gap-1.5">
            <span className="rounded-full border border-black/15 bg-[#CCFF00] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.04em] text-black shadow-sm">
              {badgeLabel}
            </span>
            {project.lifecycleStatus === "in_progress" && (
              <span className="rounded-full bg-neutral-900/90 px-2.5 py-1 text-[11px] font-medium text-white">
                In Progress
              </span>
            )}
          </div>
          <Link
            href={`/projects/${project.slug}`}
            aria-label={`View ${project.title} project details`}
            className="group relative block h-full w-full"
          >
            {imgUrl ? (
              <SmartImage
                src={imgUrl}
                alt={project.title}
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.015]"
              />
            ) : (
              <div className="flex h-full min-h-[240px] w-full items-center justify-center text-sm text-neutral-400">
                Project preview
              </div>
            )}
          </Link>
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
              {[project.categoryName, project.projectType].filter(Boolean).join(" · ") || badgeLabel}
            </p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
              <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-primary">
                {project.title}
              </Link>
            </h3>
            {project.shortDescription ? (
              <p className="mt-3 text-body text-foreground/90">{project.shortDescription}</p>
            ) : null}
            {project.whatIBuilt.length > 0 ? (
              <ul className="mt-5 space-y-2 text-[15px] text-muted-foreground">
                {project.whatIBuilt.slice(0, 3).map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-border pt-5">
            {canEmbed ? (
              <Button type="button" size="sm" onClick={() => openInLiveScreen(project.slug)} className="hidden md:inline-flex">
                <Play className="size-3.5" aria-hidden="true" />
                Try live here
              </Button>
            ) : null}
            <Button asChild size="sm" variant="outline">
              <Link href={`/projects/${project.slug}`}>
                View project
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            {external ? (
              <a
                href={external.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                {external.label}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}

function ProjectCard({ project }: { project: PublicProject }) {
  const external = getExternalInfo(project);
  const imgUrl = project.thumbnailUrl || project.coverUrl;
  const isCaseStudy = project.classification === "client_work";
  const badgeLabel = getProjectClassificationLabel(project.classification);
  const canEmbed = project.showInLiveShowcase && Boolean(project.demoUrl || project.liveUrl);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-card">
      <div className="relative aspect-[16/9] overflow-hidden border-b border-border bg-neutral-900">
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
          <Badge variant={isCaseStudy ? "default" : "accent"}>{badgeLabel}</Badge>
          {project.lifecycleStatus === "in_progress" && (
            <Badge variant="outline" className="bg-white/95 text-foreground">
              In Progress
            </Badge>
          )}
        </div>
        <Link
          href={`/projects/${project.slug}`}
          aria-label={`View ${project.title} project details`}
          className="group relative block h-full w-full"
        >
          {imgUrl ? (
            <SmartImage
              src={imgUrl}
              alt={project.title}
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.015]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">
              Preview image
            </div>
          )}
        </Link>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
            {[project.categoryName, project.projectType].filter(Boolean).join(" · ") || badgeLabel}
          </p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-primary">
              {project.title}
            </Link>
          </h3>
          {project.shortDescription ? (
            <p className="mt-3 text-body text-muted-foreground">{project.shortDescription}</p>
          ) : null}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-border pt-4 text-[15px]">
          {canEmbed ? (
            <button
              type="button"
              onClick={() => openInLiveScreen(project.slug)}
              className="hidden items-center gap-1.5 font-semibold text-primary hover:underline md:inline-flex"
            >
              <Play className="size-3.5" aria-hidden="true" />
              Try live here
            </button>
          ) : null}
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 font-medium text-foreground transition-colors hover:text-primary"
          >
            View project
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          {external ? (
            <a
              href={external.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {external.label}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function Projects({
  projects,
  categoryCount = 0,
}: {
  projects: PublicProject[];
  categoryCount?: number;
}) {
  const homepageProjects = projects.filter((p) => p.showOnHomepage || p.isFeatured);
  const displayPool = homepageProjects.length > 0 ? homepageProjects : projects;

  const caseStudies = displayPool.filter((p) => p.classification === "client_work");
  const previousWork = displayPool.filter((p) => p.classification === "personal");
  const designConcepts = displayPool.filter(
    (p) => p.classification !== "client_work" && p.classification !== "personal"
  );

  const [leadCaseStudy, ...otherCaseStudies] = caseStudies;
  const [leadPreviousWork, ...otherPreviousWork] = previousWork;
  const [leadConcept, ...otherConcepts] = designConcepts;

  const headingTitle =
    previousWork.length > 0 && caseStudies.length === 0 && designConcepts.length === 0
      ? "Selected previous work & live builds"
      : previousWork.length > 0 && caseStudies.length > 0
        ? "Previous work, client case studies & concepts"
        : "Real client case studies & original design concepts";

  const headingDescription =
    previousWork.length > 0 && caseStudies.length === 0 && designConcepts.length === 0
      ? "Browse recent websites, web applications, and management systems built by JaniduDev Studio. Top builds appear first—launch the interactive preview or inspect technical details."
      : "Every entry below is clearly labeled so you can distinguish previous studio builds, client case studies, and original design concepts.";

  return (
    <section id="work" className="scroll-mt-20 py-20 sm:py-28">
      <span id="projects" className="scroll-mt-24" aria-hidden="true" />
      <div className="container">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <SectionHeading
            label="Portfolio"
            title={headingTitle}
            description={headingDescription}
          />
          {projects.length > 0 && (
            <p className="text-sm font-medium text-muted-foreground shrink-0">
              {projects.length} published {projects.length === 1 ? "project" : "projects"}
              {categoryCount > 0
                ? ` across ${categoryCount} ${categoryCount === 1 ? "industry" : "industries"}`
                : ""}
            </p>
          )}
        </div>

        {projects.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-border bg-surface p-10 text-center sm:p-14">
            <FolderOpen className="mx-auto size-9 text-muted-foreground/60" aria-hidden="true" />
            <h3 className="mt-4 text-xl font-semibold text-foreground">
              Portfolio showcase is being updated
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-body text-muted-foreground">
              Published case studies and design concepts will appear here automatically as they are curated and approved for display. Explore my services or get in touch directly to discuss your project.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/#contact">Start a project</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/services">Explore services</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-12 space-y-16">
            {caseStudies.length > 0 && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                      Real Client Case Studies
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Delivered or staged client commissions published with explicit client permission.
                    </p>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    {caseStudies.length} {caseStudies.length === 1 ? "case study" : "case studies"}
                  </span>
                </div>

                {leadCaseStudy?.isFeatured ? (
                  <>
                    <WideProjectFeature project={leadCaseStudy} />
                    {otherCaseStudies.length > 0 && (
                      <div className="grid gap-8 md:grid-cols-2">
                        {otherCaseStudies.map((p) => (
                          <ProjectCard key={p.id} project={p} />
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="grid gap-8 md:grid-cols-2">
                    {caseStudies.map((p) => (
                      <ProjectCard key={p.id} project={p} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {previousWork.length > 0 && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                      Previous Work
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Live websites, web applications, and software platforms built by JaniduDev Studio.
                    </p>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    {previousWork.length} {previousWork.length === 1 ? "project" : "projects"}
                  </span>
                </div>

                {caseStudies.length === 0 && leadPreviousWork?.isFeatured ? (
                  <>
                    <WideProjectFeature project={leadPreviousWork} />
                    {otherPreviousWork.length > 0 && (
                      <div className="grid gap-8 md:grid-cols-2">
                        {otherPreviousWork.map((p) => (
                          <ProjectCard key={p.id} project={p} />
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="grid gap-8 md:grid-cols-2">
                    {previousWork.map((p) => (
                      <ProjectCard key={p.id} project={p} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {designConcepts.length > 0 && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                      Design Concepts
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Original samples and interactive layouts created by JaniduDev Studio to demonstrate structure and booking flows—not third-party client commissions.
                    </p>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    {designConcepts.length} {designConcepts.length === 1 ? "concept" : "concepts"}
                  </span>
                </div>

                {caseStudies.length === 0 && previousWork.length === 0 && leadConcept?.isFeatured ? (
                  <>
                    <WideProjectFeature project={leadConcept} />
                    {otherConcepts.length > 0 && (
                      <div className="grid gap-8 md:grid-cols-2">
                        {otherConcepts.map((p) => (
                          <ProjectCard key={p.id} project={p} />
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="grid gap-8 md:grid-cols-2">
                    {designConcepts.map((p) => (
                      <ProjectCard key={p.id} project={p} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <WorkErpVideoShowcase />
      </div>
    </section>
  );
}
