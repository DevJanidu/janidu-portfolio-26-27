"use client";

import Link from "next/link";
import { ArrowRight, Check, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const SYSTEM_CAPABILITIES = [
  "Turn scattered WhatsApp and email enquiries into one organised request inbox",
  "Manage bookings, studio availability, schedules, and reminders in real time",
  "Generate itemized quotations, track deposits, and monitor monthly revenue",
  "Tailored end-to-end workflows built for salons, bridal studios, clinics, and service teams",
];

export function WorkErpVideoShowcase() {
  return (
    <article
      id="erp-video-showcase"
      className="mt-14 scroll-mt-24 overflow-hidden rounded-xl border border-border bg-surface shadow-card"
    >
      <div className="grid items-center gap-0 lg:grid-cols-[1.22fr_0.78fr]">
        <div className="border-b border-border bg-neutral-950 lg:border-b-0 lg:border-r">
          <div className="relative aspect-video w-full overflow-hidden bg-neutral-950">
            <video
              controls
              playsInline
              preload="metadata"
              poster="/assets/videos/bridal-business-management-poster.jpg"
              aria-label="Bridal business management system and ERP walkthrough video in 1080p"
              className="h-full w-full object-contain"
            >
              <source
                src="/assets/videos/bridal-business-management-1080p.mp4"
                type="video/mp4"
              />
              Your browser does not support inline MP4 video playback. You can{" "}
              <a
                href="/assets/videos/bridal-business-management-1080p.mp4"
                className="underline"
              >
                download the 1080p walkthrough video
              </a>
              .
            </video>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-neutral-950 px-4 py-2.5 text-xs text-neutral-300">
            <span className="inline-flex items-center gap-1.5 font-medium text-white">
              <PlayCircle className="size-3.5 text-emerald-400" aria-hidden="true" />
              Bridal &amp; Appointment ERP System Walkthrough
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
              Custom Business Software &middot; ERP Demo
            </p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-[1.65rem]">
              Build a management system or ERP for your business
            </h3>
            <p className="mt-3 text-body text-muted-foreground">
              Watch how a custom web-based management platform replaces disconnected chats, paper diaries, and manual calculators with one fast internal workspace.
            </p>

            <ul className="mt-5 space-y-2.5 text-[15px] text-foreground/90">
              {SYSTEM_CAPABILITIES.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-border pt-5">
            <Button asChild size="sm">
              <Link href="/#contact">
                Request a custom system
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/projects/salon-erp">Explore live ERP demo</Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
