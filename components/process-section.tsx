import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { onboardingSteps, paymentConfig } from "@/lib/data";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";

export function ProcessSection() {
  return (
    <section id="process" className="scroll-mt-20 py-20 sm:py-28">
      <div className="container">
        <SectionHeading
          label="How we work · Your website journey"
          title="A clear 10-step process from discovery to after-launch support"
          description="Every step is documented in writing—with clear milestones, invoices before payment, receipts after verification, a private preview link, and 30 days of post-launch warranty."
        />

        <div className="mt-12 grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <ol className="divide-y divide-border border-y border-border">
            {onboardingSteps.map((step) => (
              <li
                key={step.number}
                className="grid gap-2.5 py-6 sm:grid-cols-[64px_1fr] sm:gap-5"
              >
                <span className="text-sm font-semibold tracking-wide text-primary">
                  Step {step.number}
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="rounded-lg border border-border bg-surface p-6 shadow-card sm:p-8 lg:sticky lg:top-24">
            <h3 className="text-xl font-semibold tracking-tight text-foreground">
              Transparent proposals, invoices &amp; policies
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              Before any personalized design or development begins, you receive a
              written proposal defining exact deliverables, revision rounds (1 for
              Single Page, 2 for Business Website, 3 for Premium Website, or custom
              per agreement), estimated timeline, and currency.
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              Domain registration, hosting, and optional ongoing maintenance are
              always itemized separately—never hidden in fine print.
            </p>

            <div className="mt-6 rounded-md border border-border bg-background p-4 sm:p-5">
              <p className="text-base font-semibold text-foreground">
                {paymentConfig.headline}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {paymentConfig.details}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium text-primary">
              <Link href="/pricing" className="hover:underline">View regional packages →</Link>
              <Link href="/terms" className="hover:underline">Terms of Service →</Link>
              <Link href="/refund-policy" className="hover:underline">Refund Policy →</Link>
            </div>

            <div className="mt-6">
              <Button asChild size="lg" className="w-full sm:w-auto">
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
