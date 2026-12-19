import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

export function FaqSection({ items }: { items: FaqEntry[] }) {
  if (items.length === 0) return null;

  return (
    <section
      id="faq"
      className="scroll-mt-20 border-t border-border bg-surface py-20 sm:py-28"
    >
      <div className="container max-w-4xl">
        <SectionHeading
          label="Frequently asked questions"
          title="Clear answers before you commit"
          description="Straightforward details on scope, timeline estimates, 50/50 payments, revision rounds, warranty, hosting, source code, and refunds."
        />

        <div className="mt-10 divide-y divide-border border-y border-border">
          {items.map((item, idx) => (
            <details key={item.id} open={idx === 0} className="group py-5">
              <summary className="flex w-full cursor-pointer list-none items-start justify-between gap-4 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                <span className="text-base font-semibold text-foreground sm:text-lg">
                  {item.question}
                </span>
                <ChevronDown
                  className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180 group-open:text-primary"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 pr-8 text-[15px] leading-relaxed text-muted-foreground whitespace-pre-line">
                {item.answer}
              </p>
            </details>
          ))}
        </div>

        <p className="mt-6 text-sm text-muted-foreground">
          Looking for full commercial rules? Read our{" "}
          <Link href="/terms" className="font-medium text-primary hover:underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/refund-policy" className="font-medium text-primary hover:underline">
            Refund &amp; Cancellation Policy
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
