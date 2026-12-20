import Link from "next/link";
import { notFound } from "next/navigation";
import { unstable_noStore as noStore } from "next/cache";
import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  EyeOff,
} from "lucide-react";
import { profile, siteUrl } from "@/lib/data";
import {
  getPublicProjectBySlug,
  getRelatedPublicProjects,
} from "@/lib/cms/queries";
import { getAdminSession } from "@/lib/auth-guard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { JsonLd } from "@/components/json-ld";
import { getProjectClassificationLabel } from "@/lib/validation/project";
import { SmartImage } from "@/components/smart-image";
import { ENTITY_IDS } from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

type Params = { slug: string };
type SearchParams = { preview?: string };

async function resolveProjectForRequest(slug: string, previewFlag?: string) {
  if (previewFlag === "1") {
    noStore(); // NEVER allow authenticated preview responses into shared CDN/ISR caches
    const admin = await getAdminSession();
    if (admin) {
      const project = await getPublicProjectBySlug(slug, { allowPreview: true });
      return { project, isAdminPreview: true };
    }
  }
  const project = await getPublicProjectBySlug(slug, { allowPreview: false });
  return { project, isAdminPreview: false };
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const { project, isAdminPreview } = await resolveProjectForRequest(slug, sp.preview);

  if (!project) {
    return {
      title: "Project not found",
      robots: { index: false, follow: false },
    };
  }

  const classLabel = getProjectClassificationLabel(project.classification);
  const defaultTitle = `${project.title} | ${classLabel} by ${profile.publicName}`;
  const title = project.seoTitle || defaultTitle;
  const description =
    project.seoDescription ||
    project.shortDescription ||
    `${project.title} by ${profile.publicName}.`;
  const url = `${siteUrl}/projects/${project.slug}`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots:
      isAdminPreview || project.status !== "published"
        ? { index: false, follow: false }
        : { index: true, follow: true },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: profile.publicName,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function ProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const { project, isAdminPreview } = await resolveProjectForRequest(slug, sp.preview);

  if (!project) {
    notFound();
  }

  const isCaseStudy = project.classification === "client_work";
  const isPreviousWork = project.classification === "personal";
  const badgeLabel = getProjectClassificationLabel(project.classification);
  const externalUrl = project.liveUrl || project.demoUrl;
  const externalLabel = project.liveUrl ? "Visit live website" : "Open live demo";
  const url = `${siteUrl}/projects/${project.slug}`;
  const relatedProjects = await getRelatedPublicProjects(project.slug, 4);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Work", item: `${siteUrl}/#work` },
      { "@type": "ListItem", position: 3, name: project.title, item: url },
    ],
  };

  const creativeWorkJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${url}#creativework`,
    name: project.title,
    description: project.shortDescription || project.fullDescription,
    url,
    mainEntityOfPage: url,
    image: `${siteUrl}/projects/${project.slug}/opengraph-image`,
    dateModified: project.updatedAt,
    ...(project.completedAt ? { datePublished: project.completedAt } : {}),
    ...(project.categoryName ? { genre: project.categoryName } : {}),
    author: { "@id": ENTITY_IDS.founder },
    creator: { "@id": ENTITY_IDS.organization },
    publisher: { "@id": ENTITY_IDS.organization },
  };

  return (
    <article className="pb-24 pt-24 sm:pt-32">
      <div className="container max-w-4xl">
        {!isAdminPreview && project.status === "published" && (
          <>
            <JsonLd data={breadcrumbJsonLd} />
            <JsonLd data={creativeWorkJsonLd} />
          </>
        )}

        {isAdminPreview && project.status !== "published" && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            <div className="flex items-center gap-2">
              <EyeOff className="size-4 shrink-0" />
              <span>
                <strong>Private Admin Preview</strong> — Publication status:{" "}
                <span className="capitalize font-semibold">{project.status}</span> (Lifecycle:{" "}
                {project.lifecycleStatus === "in_progress" ? "In Progress" : "Completed"}). Public visitors receive 404.
              </span>
            </div>
            <Link
              href={`/admin/projects/${project.id}`}
              className="text-xs font-semibold underline underline-offset-2"
            >
              Return to Editor →
            </Link>
          </div>
        )}

        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <Link href="/" className="transition-colors hover:text-foreground">Home</Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </li>
            <li className="flex items-center gap-1.5">
              <Link
                href={project.categorySlug ? `/categories/${project.categorySlug}` : "/#work"}
                className="transition-colors hover:text-foreground"
              >
                {project.categoryName || "Work"}
              </Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </li>
            <li aria-current="page" className="font-medium text-foreground">
              {project.title}
            </li>
          </ol>
        </nav>

        {/* Project header */}
        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={isCaseStudy ? "default" : "accent"}>{badgeLabel}</Badge>
            {project.lifecycleStatus === "in_progress" && (
              <Badge variant="outline">In Progress</Badge>
            )}
            {project.categoryName && <Badge variant="outline">{project.categoryName}</Badge>}
            {project.country && <Badge variant="outline">{project.country}</Badge>}
          </div>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            {project.title}
          </h1>

          {project.shortDescription && (
            <p className="mt-4 max-w-3xl text-body text-muted-foreground sm:text-body-lg">
              {project.shortDescription}
            </p>
          )}

          {isPreviousWork ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Selected previous project designed and built by {profile.publicName}.
            </p>
          ) : !isCaseStudy ? (
            <p className="mt-3 text-xs text-muted-foreground">
              This is an original design concept created by {profile.publicName} to demonstrate layout and functionality—not a commissioned third-party business website.
            </p>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {externalUrl && (
              <Button asChild size="lg">
                <a href={externalUrl} target="_blank" rel="noopener noreferrer">
                  {externalLabel}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </Button>
            )}
            {project.customLinks.map((lnk, i) => (
              <Button key={i} asChild size="lg" variant="outline">
                <a href={lnk.url} target="_blank" rel="noopener noreferrer">
                  {lnk.label}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </Button>
            ))}
            <Button asChild size="lg" variant="outline">
              <Link href={`/?design=${encodeURIComponent(project.slug)}#contact`}>
                Start a similar project
              </Link>
            </Button>
          </div>
        </header>

        {/* Lead Cover Image */}
        {(project.coverUrl || project.thumbnailUrl) && (
          <figure className="mt-10">
            <div className="screenshot-frame relative aspect-[16/10] overflow-hidden bg-neutral-900">
              <SmartImage
                src={project.coverUrl || project.thumbnailUrl || ""}
                alt={project.title}
                sizes="(max-width: 1024px) 100vw, 896px"
                priority
                className="object-cover object-top"
              />
            </div>
          </figure>
        )}

        {/* Brief / Overview & What I Built */}
        {(project.briefText || project.fullDescription || project.whatIBuilt.length > 0) && (
          <div className="mt-14 grid gap-10 border-y border-border py-12 md:grid-cols-[0.95fr_1.05fr]">
            {(project.briefText || project.fullDescription) && (
              <section className="space-y-4">
                <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  {project.briefText ? "The brief" : "Project overview"}
                </h2>
                {project.briefText && (
                  <p className="text-body text-muted-foreground whitespace-pre-line">
                    {project.briefText}
                  </p>
                )}
                {project.fullDescription && (
                  <p className="text-body text-muted-foreground whitespace-pre-line">
                    {project.fullDescription}
                  </p>
                )}
              </section>
            )}

            {project.whatIBuilt.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  What I built
                </h2>
                <ul className="mt-3 space-y-3 text-[16px] leading-relaxed text-foreground/90">
                  {project.whatIBuilt.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {/* Gallery Screenshots */}
        {project.gallery.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Key screens
            </h2>
            <div className="mt-8 space-y-12">
              {project.gallery.map((screen) => (
                <figure key={screen.id} className="content-auto">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-border bg-surface shadow-card">
                    <SmartImage
                      src={screen.url}
                      alt={screen.altText || project.title}
                      sizes="(max-width: 1024px) 100vw, 896px"
                      className="object-cover object-top"
                    />
                  </div>
                  {(screen.title || screen.caption) && (
                    <figcaption className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                      {screen.title && (
                        <strong className="font-semibold text-foreground">{screen.title}: </strong>
                      )}
                      {screen.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Verified Delivery Notes */}
        {project.verifiedOutcomes.length > 0 && (
          <section className="mt-14 rounded-lg border border-border bg-surface p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">
              Delivery details
            </h2>
            <ul className="mt-3 space-y-2 text-[16px] text-muted-foreground">
              {project.verifiedOutcomes.map((outcome) => (
                <li key={outcome} className="flex items-start gap-2.5">
                  <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Related published projects */}
        {relatedProjects.length > 0 && (
          <section className="mt-16 border-t border-border pt-10">
            <h2 className="text-xl font-semibold text-foreground">More from the portfolio</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {relatedProjects.map((other) => (
                <Link
                  key={other.id}
                  href={`/projects/${other.slug}`}
                  className="group flex flex-col justify-between rounded-lg border border-border bg-surface p-5 transition-colors hover:border-primary/40"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      {getProjectClassificationLabel(other.classification)}
                      {other.categoryName ? ` · ${other.categoryName}` : ""}
                    </p>
                    <h3 className="mt-1.5 text-lg font-semibold text-foreground group-hover:text-primary">
                      {other.title}
                    </h3>
                    {other.shortDescription && (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-2">
                        {other.shortDescription}
                      </p>
                    )}
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                    View project
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
          <Button asChild variant="ghost">
            <Link href="/#work">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to portfolio
            </Link>
          </Button>
          <Button asChild>
            <Link href="/#contact">Start a project</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
