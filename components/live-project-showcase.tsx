"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ExternalLink, Monitor, RotateCw, Smartphone } from "lucide-react";
import type { PublicProject } from "@/lib/cms/queries";
import { getProjectClassificationLabel } from "@/lib/validation/project";
import { EnquireDesignButton } from "@/components/enquire-design-button";
import { cn } from "@/lib/utils";

export const LIVE_PREVIEW_SELECT_EVENT = "janidu:select-live-preview";

const SCROLLABLE_PREVIEW_MAP: Record<string, { desktop: string; mobile: string }> = {
  "seren-isle": {
    desktop: "/assets/projects/seren-isle-desktop-full.webp",
    mobile: "/assets/projects/seren-isle-mobile-full.webp",
  },
  "theo-tuk-tuk-tours": {
    desktop: "/assets/projects/theo-tuk-tuk-tours-desktop-full.webp",
    mobile: "/assets/projects/theo-tuk-tuk-tours-mobile-full.webp",
  },
  "words-by-sade": {
    desktop: "/assets/projects/words-by-sade-desktop-full.webp",
    mobile: "/assets/projects/words-by-sade-mobile-full.webp",
  },
};

function formatDisplayUrl(raw: string): string {
  return raw.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

export function LiveProjectShowcase({ items }: { items: PublicProject[] }) {
  const showcaseItems = items
    .map((p) => {
      const url = p.demoUrl || p.liveUrl;
      if (!url) return null;
      return {
        slug: p.slug,
        title: p.title,
        url,
        displayUrl: formatDisplayUrl(url),
        summary:
          p.shortDescription ||
          "Explore this live interactive build right here on the page across desktop and mobile views.",
        badge: getProjectClassificationLabel(p.classification),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (showcaseItems.length === 0) return null;
  return <LiveProjectShowcaseInner items={showcaseItems} />;
}

function LiveProjectShowcaseInner({
  items,
}: {
  items: Array<{
    slug: string;
    title: string;
    url: string;
    displayUrl: string;
    summary: string;
    badge: string;
  }>;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollPreviewRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeSlug, setActiveSlug] = useState<string>(items[0].slug);
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [reloadKey, setReloadKey] = useState(0);
  const [isSwitching, setIsSwitching] = useState(false);
  const [iframeReady, setIframeReady] = useState(false);

  const activeItem = items.find((item) => item.slug === activeSlug) ?? items[0];
  const scrollablePreview = SCROLLABLE_PREVIEW_MAP[activeItem.slug];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || iframeReady) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIframeReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [iframeReady]);

  useEffect(() => {
    if (!isSwitching) return;
    const timer = window.setTimeout(() => setIsSwitching(false), 1800);
    return () => window.clearTimeout(timer);
  }, [isSwitching, activeSlug, reloadKey]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 92%", "start 22%"],
  });

  const scale = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [1, 1] : [0.95, 1]);
  const y = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [40, 0]);

  useEffect(() => {
    function onSelectLivePreview(e: Event) {
      const slug = (e as CustomEvent<{ slug?: string }>).detail?.slug;
      if (!slug) return;
      if (items.some((item) => item.slug === slug)) {
        setActiveSlug(slug);
        setIsSwitching(true);
        sectionRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    }
    window.addEventListener(LIVE_PREVIEW_SELECT_EVENT, onSelectLivePreview);
    return () => window.removeEventListener(LIVE_PREVIEW_SELECT_EVENT, onSelectLivePreview);
  }, [items]);

  return (
    <section
      id="live-showcase"
      ref={sectionRef}
      className="hidden md:block scroll-mt-20 border-t border-border bg-white pb-20 pt-14 sm:pb-24 sm:pt-16"
      aria-label="Interactive live project preview"
    >
      <div className="mx-auto w-full max-w-[1440px] px-3 sm:px-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="section-label">{activeItem.badge} &middot; Interactive live preview</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Try {activeItem.title} right here on the page
            </h2>
            <p className="mt-2.5 text-body text-muted-foreground">{activeItem.summary}</p>
          </div>

          {items.length > 1 && (
            <div role="tablist" aria-label="Switch live interactive project" className="flex flex-wrap items-center gap-2">
              {items.map((item) => {
                const selected = item.slug === activeItem.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      if (item.slug !== activeSlug) {
                        setActiveSlug(item.slug);
                        setIsSwitching(true);
                      }
                    }}
                    className={cn(
                      "rounded-md border px-3.5 py-2 text-sm font-medium transition-colors",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-surface text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                    )}
                  >
                    {item.title}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <motion.div style={{ scale, y }} className="mt-8 origin-top will-change-transform">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-frame">
            <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-20 h-36 w-36 overflow-hidden">
              <span className="absolute -left-[44px] top-[34px] block w-[180px] -rotate-45 border-y border-black/15 bg-[#CCFF00] py-1.5 text-center text-[10px] font-extrabold uppercase tracking-[0.06em] text-black shadow-sm">
                {activeItem.badge}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-secondary/75 py-3 pl-28 pr-4 sm:pl-32 sm:pr-5">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-border" />
                  <span className="size-2.5 rounded-full bg-border" />
                  <span className="size-2.5 rounded-full bg-border" />
                </span>
                <div className="flex items-center gap-2 rounded-md border border-border bg-white px-3 py-1 text-xs font-medium text-muted-foreground">
                  <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
                  <span className="max-w-[200px] truncate sm:max-w-[340px]">{activeItem.displayUrl}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div role="group" aria-label="Preview viewport size" className="hidden items-center rounded-md border border-border bg-white p-0.5 sm:inline-flex">
                  <button
                    type="button"
                    onClick={() => setViewportMode("desktop")}
                    aria-pressed={viewportMode === "desktop"}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors",
                      viewportMode === "desktop" ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Monitor className="size-3.5" aria-hidden="true" />
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewportMode("mobile")}
                    aria-pressed={viewportMode === "mobile"}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors",
                      viewportMode === "mobile" ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Smartphone className="size-3.5" aria-hidden="true" />
                    Mobile
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsSwitching(true);
                    setReloadKey((k) => k + 1);
                  }}
                  aria-label={`Reload ${activeItem.title} preview`}
                  className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-white text-muted-foreground transition-colors hover:text-foreground"
                >
                  <RotateCw className="size-3.5" aria-hidden="true" />
                </button>

                <a
                  href={activeItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open live website for ${activeItem.title} in new tab`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-white px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Open live</span>
                </a>

                <EnquireDesignButton conceptSlug={activeItem.slug} conceptTitle={activeItem.title} label="Use this style" size="sm" />
              </div>
            </div>

            <div className="relative flex justify-center bg-[#F0EFEA]">
              {isSwitching ? (
                <div aria-live="polite" className="pointer-events-none absolute right-4 top-4 z-10 rounded-md border border-border bg-white/95 px-3 py-1.5 text-xs font-medium text-foreground shadow-sm">
                  Loading {activeItem.title}...
                </div>
              ) : null}

              <div
                className={cn(
                  "w-full transition-all duration-300",
                  viewportMode === "mobile"
                    ? "my-6 max-w-[390px] overflow-hidden rounded-[24px] border border-border bg-white shadow-elevated"
                    : "max-w-none bg-white"
                )}
              >
                {scrollablePreview ? (
                  <div
                    ref={scrollPreviewRef}
                    key={`${activeItem.slug}-${viewportMode}-${reloadKey}`}
                    className={cn(
                      "relative w-full overflow-y-auto overscroll-contain bg-white",
                      viewportMode === "mobile"
                        ? "h-[740px]"
                        : "h-[700px] sm:h-[82vh] sm:min-h-[760px] lg:h-[86vh] lg:min-h-[820px] lg:max-h-[980px]"
                    )}
                  >
                    <Image
                      src={viewportMode === "mobile" ? scrollablePreview.mobile : scrollablePreview.desktop}
                      alt={`${activeItem.title} interactive full-page ${viewportMode} preview`}
                      width={viewportMode === "mobile" ? 390 : 1440}
                      height={8000}
                      unoptimized
                      onLoad={() => setIsSwitching(false)}
                      className="block h-auto w-full select-none"
                    />
                    <div className="sticky bottom-3 z-10 flex justify-center px-3 pointer-events-none">
                      <a
                        href={activeItem.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-border bg-white/95 px-4 py-1.5 text-xs font-medium text-foreground shadow-elevated backdrop-blur-sm transition-colors hover:border-primary hover:text-primary"
                      >
                        <span>Scroll preview or launch live website</span>
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                ) : iframeReady ? (
                  <iframe
                    key={`${activeItem.slug}-${reloadKey}`}
                    src={activeItem.url}
                    title={`${activeItem.title} live interactive website preview`}
                    loading="lazy"
                    onLoad={() => setIsSwitching(false)}
                    className={cn(
                      "block w-full border-0 bg-white",
                      viewportMode === "mobile"
                        ? "h-[740px]"
                        : "h-[700px] sm:h-[82vh] sm:min-h-[760px] lg:h-[86vh] lg:min-h-[820px] lg:max-h-[980px]"
                    )}
                    allow="clipboard-write"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="flex h-[700px] items-center justify-center text-sm text-muted-foreground">
                    Interactive preview ready on scroll...
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
