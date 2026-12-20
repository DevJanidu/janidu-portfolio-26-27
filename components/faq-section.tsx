"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { cn } from "@/lib/utils";

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

export function FaqSection({ items }: { items: FaqEntry[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (items.length === 0) return null;

  return (
    <section
      id="faq"
      className="section-pad scroll-mt-16 border-t border-border bg-[#FAF9F6]"
    >
      <div className="container max-w-4xl">
        <SectionHeading
          label="Frequently asked questions"
          title="Clear answers before you commit"
          description="Straightforward details on scope, timeline estimates, 50/50 payments, revision rounds, warranty, hosting, source code, and refunds."
        />

        <div className="mt-8 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white shadow-card">
          {items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="px-4 sm:px-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 py-2.5 text-left transition-colors focus-visible:outline-none"
                >
                  <span className="text-[17px] font-semibold leading-snug text-foreground">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-5 shrink-0 text-slate-500 transition-transform duration-200",
                      isOpen ? "rotate-180 text-primary" : ""
                    )}
                    aria-hidden="true"
                  />
                </button>
                <div
                  id={`faq-panel-${item.id}`}
                  hidden={!isOpen}
                  className="pb-4"
                >
                  <p className="type-body prose-width text-slate-700 whitespace-pre-line">
                    {item.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <p className="type-small mt-6 text-slate-700">
          Looking for full commercial rules? Read our{" "}
          <Link href="/terms" className="font-semibold text-primary hover:underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/refund-policy" className="font-semibold text-primary hover:underline">
            Refund &amp; Cancellation Policy
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
