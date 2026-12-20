import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { onboardingSteps, paymentConfig } from "@/lib/data";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";

const PHASES = [
  { label: "Agree", start: 0, end: 4 },
  { label: "Build", start: 4, end: 7 },
  { label: "Launch", start: 7, end: 10 },
] as const;

export function ProcessSection() {
  return (
    <section id="process" className="section-pad scroll-mt-16 border-t border-border bg-white">
      <div className="container">
        <SectionHeading
          label="How we work"
          title="A clear 10-step process from discovery to launch"
          description="Every step is agreed in writing, with clear milestones, itemized invoices before payment, a live preview link, and 30 days of launch support."
        />

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start lg:gap-12">
          <div className="space-y-4">
            {PHASES.map((phase) => {
              const phaseSteps = onboardingSteps.slice(phase.start, phase.end);
              return (
                <div key={phase.label}>
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.1em] text-primary">
                    Phase &middot; {phase.label}
                  </p>
                  <ol className="relative space-y-2 pl-6 before:absolute before:bottom-4 before:left-[19px] before:top-4 before:w-0.5 before:bg-slate-200">
                    {phaseSteps.map((step) => (
                      <li key={step.number} className="relative pl-6">
                        <span
                          aria-hidden="true"
                          className="absolute -left-6 top-2.5 flex size-10 items-center justify-center rounded-full border-2 border-white bg-primary text-xs font-bold text-white shadow-sm"
                        >
                          {step.number}
                        </span>

                        <details className="group rounded-2xl border border-border bg-[#FAF9F6] px-3.5 py-1.5 transition-colors open:bg-white open:shadow-card">
                          <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 py-1 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                            <div className="min-w-0">
                              <h3 className="text-[17px] sm:text-[18px] font-bold leading-snug text-foreground">
                                {step.title}
                              </h3>
                              <p className="mt-0.5 hidden line-clamp-1 text-sm text-slate-600 sm:block group-open:hidden">
                                {step.body}
                              </p>
                            </div>
                            <ChevronDown
                              className="size-5 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180 group-open:text-primary"
                              aria-hidden="true"
                            />
                          </summary>
                          <p className="type-body pb-3 pt-1 text-slate-700">
                            {step.body}
                          </p>
                        </details>
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-border bg-[#FAF9F6] p-5 shadow-card md:rounded-[20px] md:p-6 lg:sticky lg:top-24">
            <h3 className="type-h3 text-foreground">
              Transparent proposals &amp; payments
            </h3>

            <div className="mt-4 rounded-xl border border-primary/20 bg-white p-4">
              <p className="text-lg font-extrabold tracking-tight text-primary">
                50% advance &middot; 50% before launch
              </p>
              <p className="type-small mt-1.5 text-slate-700">
                {paymentConfig.details}
              </p>
            </div>

            <p className="type-body prose-width mt-4 text-slate-700">
              Every proposal lists exact pages, revision rounds (1 to 3 depending on tier), timeline, and currency. Domain and hosting stay itemized separately.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/pricing"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-border bg-white px-3.5 text-sm font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-accent"
              >
                Regional packages &rarr;
              </Link>
              <Link
                href="/terms"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-border bg-white px-3.5 text-sm font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-accent"
              >
                Terms &rarr;
              </Link>
              <Link
                href="/refund-policy"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-border bg-white px-3.5 text-sm font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-accent"
              >
                Refund Policy &rarr;
              </Link>
            </div>

            <div className="mt-5">
              <Button asChild size="lg" className="h-12 w-full rounded-xl text-base font-semibold">
                <Link href="/#contact">
                  Request a written proposal
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
