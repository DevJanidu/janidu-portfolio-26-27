"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, FolderOpen, Play } from "lucide-react";
import type { PublicProject } from "@/lib/cms/queries";
import { LIVE_PREVIEW_SELECT_EVENT } from "@/components/live-project-showcase";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/smart-image";
import { cn } from "@/lib/utils";

function openInLiveScreen(slug: string) {
  window.dispatchEvent(new CustomEvent(LIVE_PREVIEW_SELECT_EVENT, { detail: { slug } }));
}

function getExternalInfo(project: PublicProject): { url: string; label: string } | null {
  if (project.liveUrl) return { url: project.liveUrl, label: "Live site" };
  if (project.demoUrl) return { url: project.demoUrl, label: "Open demo" };
  return null;
}

const SHORT_CATEGORY_LABELS: Record<string, string> = {
  "tourism-hospitality": "Tourism",
  "food-catering": "Food",
  salons: "Salons",
  "creative-editorial": "Creative",
  "web-apps-software": "Web Apps",
  "professional-services": "Services",
};

function getShortCategoryLabel(project: PublicProject): string {
  if (project.categorySlug && SHORT_CATEGORY_LABELS[project.categorySlug]) {
    return SHORT_CATEGORY_LABELS[project.categorySlug];
  }
  const raw = project.categoryName?.trim();
  if (!raw) return "Studio Build";
  return raw.split("&")[0].trim();
}

function FeaturedWorkCard({ project }: { project: PublicProject }) {
  const external = getExternalInfo(project);
  const imgUrl = project.thumbnailUrl || project.coverUrl;
  const canEmbed = project.showInLiveShowcase && Boolean(project.demoUrl || project.liveUrl);
  const chipLabel = getShortCategoryLabel(project);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-card transition-transform duration-150 md:col-span-2 md:rounded-[20px] lg:grid lg:grid-cols-[1.1fr_0.9fr]">
      <Link
        href={`/projects/${project.slug}`}
        aria-label={`View ${project.title} project`}
        className="relative block aspect-[16/10] w-full overflow-hidden border-b border-border bg-neutral-900 lg:h-full lg:border-b-0 lg:border-r"
      >
        {imgUrl ? (
          <SmartImage
            src={imgUrl}
            alt={project.title}
            sizes="(max-width: 767px) 92vw, (max-width: 1023px) 92vw, 56vw"
            className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full min-h-[200px] w-full items-center justify-center text-sm text-neutral-400">
            Project preview
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5 md:p-6">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex shrink-0 items-center rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary">
              {chipLabel}
            </span>
            {project.projectType ? (
              <span className="type-small line-clamp-1 text-slate-600">
                {project.projectType}
              </span>
            ) : null}
          </div>

          <h3 className="type-h3 mt-2.5 text-foreground">
            <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-primary">
              {project.title}
            </Link>
          </h3>

          {project.shortDescription ? (
            <p className="type-body mt-2 line-clamp-2 text-slate-700">
              {project.shortDescription}
            </p>
          ) : null}

          {project.whatIBuilt.length > 0 ? (
            <ul className="mt-3 space-y-1.5 text-[15px] leading-snug text-slate-700">
              {project.whatIBuilt.slice(0, 3).map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="line-clamp-1 sm:line-clamp-2">{item}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="mt-4 space-y-1.5 border-t border-border pt-4">
          <Button asChild size="lg" className="h-12 w-full rounded-xl text-base font-semibold">
            <Link href={`/projects/${project.slug}`}>
              View project
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>

          {(external || canEmbed) && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              {external ? (
                <a
                  href={external.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-primary transition-colors hover:bg-accent"
                >
                  <span>{external.label}</span>
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              ) : null}
              {canEmbed ? (
                <button
                  type="button"
                  onClick={() => openInLiveScreen(project.slug)}
                  className="hidden min-h-[44px] items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-secondary hover:text-foreground md:inline-flex"
                >
                  <Play className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Try live</span>
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function CompactProjectCard({
  project,
  hiddenOnMobile = false,
  carouselOnMobile = false,
}: {
  project: PublicProject;
  hiddenOnMobile?: boolean;
  carouselOnMobile?: boolean;
}) {
  const external = getExternalInfo(project);
  const imgUrl = project.thumbnailUrl || project.coverUrl;
  const canEmbed = project.showInLiveShowcase && Boolean(project.demoUrl || project.liveUrl);
  const chipLabel = getShortCategoryLabel(project);

  return (
    <article
      className={cn(
        "group flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-card transition-transform duration-150 active:scale-[0.985] md:rounded-[20px]",
        hiddenOnMobile ? "hidden md:flex" : "flex",
        carouselOnMobile
          ? "w-[82vw] max-w-[330px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
          : ""
      )}
    >
      <Link
        href={`/projects/${project.slug}`}
        aria-label={`View ${project.title} project`}
        className="relative block aspect-[16/10] w-full overflow-hidden border-b border-border bg-neutral-900"
      >
        {imgUrl ? (
          <SmartImage
            src={imgUrl}
            alt={project.title}
            sizes="(max-width: 767px) 84vw, (max-width: 1023px) 46vw, 31vw"
            className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">
            Preview image
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5 md:p-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex shrink-0 items-center rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-primary">
              {chipLabel}
            </span>
            {project.projectType ? (
              <span className="type-small line-clamp-1 text-slate-600">
                {project.projectType}
              </span>
            ) : null}
          </div>

          <h3 className="type-h3 mt-2 text-foreground">
            <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-primary">
              {project.title}
            </Link>
          </h3>

          {project.shortDescription ? (
            <p className="type-body mt-1.5 line-clamp-2 text-slate-700">
              {project.shortDescription}
            </p>
          ) : null}
        </div>

        <div className="mt-4 space-y-1 border-t border-border pt-3.5">
          <Button asChild size="lg" className="h-12 w-full rounded-xl text-base font-semibold">
            <Link href={`/projects/${project.slug}`}>
              View project
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>

          {(external || canEmbed) && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              {external ? (
                <a
                  href={external.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-primary transition-colors hover:bg-accent"
                >
                  <span>{external.label}</span>
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              ) : null}
              {canEmbed ? (
                <button
                  type="button"
                  onClick={() => openInLiveScreen(project.slug)}
                  className="hidden min-h-[44px] items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-secondary hover:text-foreground md:inline-flex"
                >
                  <Play className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Try live</span>
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function Projects({
  projects,
}: {
  projects: PublicProject[];
  categoryCount?: number;
}) {
  const homepageProjects = useMemo(() => {
    const picked = projects.filter((p) => p.showOnHomepage || p.isFeatured);
    return picked.length > 0 ? picked : projects;
  }, [projects]);

  const filterChips = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of homepageProjects) {
      const label = getShortCategoryLabel(p);
      const key = p.categorySlug || label.toLowerCase();
      if (!map.has(key)) map.set(key, label);
    }
    return [{ key: "all", label: "All" }, ...Array.from(map, ([key, label]) => ({ key, label }))];
  }, [homepageProjects]);

  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [showAllMobile, setShowAllMobile] = useState<boolean>(false);

  const filtered = useMemo(() => {
    if (activeFilter === "all") return homepageProjects;
    return homepageProjects.filter(
      (p) => (p.categorySlug || getShortCategoryLabel(p).toLowerCase()) === activeFilter
    );
  }, [homepageProjects, activeFilter]);

  const [featuredProject, ...remainingProjects] = filtered;
  const hasHiddenMobile = activeFilter === "all" && filtered.length > 4;

  return (
    <section id="work" className="section-pad scroll-mt-16 border-t border-border bg-background">
      <span id="projects" className="scroll-mt-20" aria-hidden="true" />
      <div className="container">
        <SectionHeading
          label="Portfolio"
          title="Selected work & live builds"
          description="Websites, web applications, and management systems crafted by JaniduDev Studio—explore any build or open the live site."
        />

        {filterChips.length > 2 ? (
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="no-scrollbar mt-5 flex snap-x snap-mandatory items-center gap-2 overflow-x-auto pb-1"
          >
            {filterChips.map((chip) => {
              const selected = activeFilter === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveFilter(chip.key)}
                  className={cn(
                    "inline-flex min-h-[44px] shrink-0 snap-start items-center rounded-full border px-4 text-sm font-semibold transition-all active:scale-[0.97]",
                    selected
                      ? "border-primary bg-primary text-white shadow-button"
                      : "border-border bg-white text-slate-700 hover:border-slate-300 hover:text-foreground"
                  )}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        ) : null}

        {filtered.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-border bg-white p-8 text-center md:p-12">
            <FolderOpen className="mx-auto size-9 text-slate-400" aria-hidden="true" />
            <h3 className="type-h3 mt-4 text-foreground">Portfolio showcase is being updated</h3>
            <p className="type-body prose-width mx-auto mt-2 text-slate-700">
              Published builds will appear here dynamically. Explore studio services or send your project requirements directly.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 w-full rounded-xl sm:w-auto">
                <Link href="/#contact">Start a project</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 w-full rounded-xl sm:w-auto">
                <Link href="/services">Explore services</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-4 md:mt-8 md:space-y-6">
            {featuredProject ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-2">
                <FeaturedWorkCard key={featuredProject.id} project={featuredProject} />
              </div>
            ) : null}

            {remainingProjects.length > 0 ? (
              <div
                className={cn(
                  !showAllMobile
                    ? "no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:auto-rows-fr md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3"
                    : "grid auto-rows-fr grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3"
                )}
              >
                {remainingProjects.map((proj, idx) => (
                  <CompactProjectCard
                    key={proj.id}
                    project={proj}
                    carouselOnMobile={!showAllMobile}
                    hiddenOnMobile={!showAllMobile && activeFilter === "all" && idx >= 3}
                  />
                ))}
              </div>
            ) : null}

            {hasHiddenMobile ? (
              <div className="md:hidden">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => setShowAllMobile((v) => !v)}
                  className="h-12 w-full rounded-xl border-slate-300 bg-white text-base font-semibold text-foreground active:scale-[0.98]"
                >
                  {showAllMobile
                    ? "Show compact preview"
                    : `Show all ${filtered.length} projects`}
                </Button>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
