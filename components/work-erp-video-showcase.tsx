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
    <section
      id="erp-video-showcase"
      className="section-pad scroll-mt-16 bg-[#091C44] text-white"
    >
      <div className="container">
        <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          <div className="overflow-hidden rounded-2xl border border-white/15 bg-neutral-950 shadow-frame">
            <div className="relative aspect-video w-full overflow-hidden bg-neutral-950">
              <video
                controls
                playsInline
                preload="metadata"
                poster="/assets/videos/bridal-business-management-poster.jpg"
                aria-label="Bridal business management system and ERP walkthrough video"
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
                  download the walkthrough video
                </a>
                .
              </video>
            </div>
            <div className="flex items-center gap-2 border-t border-white/10 bg-neutral-950 px-4 py-3 text-sm font-medium text-white">
              <PlayCircle className="size-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>Bridal &amp; Appointment ERP System Walkthrough</span>
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#93C5FD] md:text-[13px]">
                Custom Business Software &middot; ERP Demo
              </p>
              <h2 className="type-h2 mt-2 text-white">
                Build a management system or ERP for your business
              </h2>
              <p className="type-lead prose-width mt-3 text-slate-200">
                Watch how a custom web-based platform replaces disconnected chats, paper diaries, and manual calculators with one fast workspace.
              </p>

              <ul className="mt-5 space-y-3 text-base text-slate-100">
                {SYSTEM_CAPABILITIES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-1 size-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="h-12 w-full rounded-xl bg-white text-base font-semibold text-foreground hover:bg-slate-100 sm:w-auto"
              >
                <Link href="/#contact">
                  Request a custom system
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 w-full rounded-xl border-white/35 bg-white/10 text-base font-semibold text-white hover:border-white/60 hover:bg-white/20 sm:w-auto"
              >
                <Link href="/projects/salon-erp">Explore live ERP demo</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
