"use client";

import { useState } from "react";
import { Check, ChevronDown, Download, Layers, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InquiryTrigger } from "@/components/pricing/inquiry-dialog";
import { cn } from "@/lib/utils";
import type { PackageTierKey } from "@/lib/regional-pricing";
import type { ResolvedSingleRegionPackage } from "@/lib/pricing/regions";

interface ComparisonRow {
  label: string;
  values: Record<PackageTierKey, string>;
}

const SHORT_TAB_NAMES: Record<PackageTierKey, string> = {
  single_page: "Single Page",
  business_website: "Business",
  premium_website: "Premium",
  custom_system: "Custom",
};

export function PricingInteractiveTiers({
  packages,
  comparisonRows,
  pdfHref,
}: {
  packages: ResolvedSingleRegionPackage[];
  comparisonRows: ComparisonRow[];
  pdfHref: string;
}) {
  const defaultFeaturedKey =
    packages.find((p) => p.hasDiscount)?.key ??
    packages.find((p) => Boolean(p.badge))?.key ??
    packages[0]?.key ??
    "single_page";
  const [activeKey, setActiveKey] = useState<PackageTierKey>(defaultFeaturedKey);
  const [showAllMobile, setShowAllMobile] = useState(false);

  return (
    <div className="space-y-10">
      {/* Mobile Quick Package Switcher (hidden on md+ where full grid shows) */}
      <div className="md:hidden">
        <div
          role="tablist"
          aria-label="Choose a website package tier"
          className="grid grid-cols-2 gap-2"
        >
          {packages.map((pkg) => {
            const selected = !showAllMobile && activeKey === pkg.key;
            return (
              <button
                key={pkg.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setShowAllMobile(false);
                  setActiveKey(pkg.key);
                }}
                className={cn(
                  "inline-flex min-h-[44px] min-w-0 w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-center text-sm font-semibold transition-all active:scale-[0.98]",
                  selected
                    ? "border-primary bg-primary text-white shadow-button"
                    : "border-border bg-white text-slate-700"
                )}
              >
                <span>{SHORT_TAB_NAMES[pkg.key] || pkg.name}</span>
                {pkg.hasDiscount && pkg.discountLabel ? (
                  <span className="rounded-full bg-[#DC2626] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    {pkg.discountPercent ? `${pkg.discountPercent}%` : "Offer"}
                  </span>
                ) : pkg.badge ? (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                      selected ? "bg-white/20 text-white" : "bg-accent text-primary"
                    )}
                  >
                    Top
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Package Grid (1 focused card on mobile unless expanded; full 2-col grid on md+) */}
      <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
        {packages.map((pkg) => {
          const isBest = Boolean(pkg.badge);
          const hasDiscount = pkg.hasDiscount;
          const isMobileActive = showAllMobile || activeKey === pkg.key;
          return (
            <article
              key={pkg.key}
              className={cn(
                "relative min-w-0 max-w-full flex-col justify-between overflow-hidden rounded-2xl border p-4 shadow-card transition-all sm:p-5 md:flex md:rounded-[20px] md:p-7",
                isBest
                  ? "border-primary bg-[#091C44] text-white shadow-elevated"
                  : "border-border bg-white text-foreground",
                hasDiscount
                  ? "border-l-[6px] border-l-[#DC2626] ring-2 ring-[#DC2626]/80 shadow-[0_18px_45px_-16px_rgba(220,38,38,0.36)]"
                  : "",
                isMobileActive ? "flex" : "hidden"
              )}
            >
              <div>
                {hasDiscount ? (
                  <div className="-ml-4 -mt-1 mb-4 flex flex-wrap items-center justify-between gap-2 sm:-ml-5 md:-ml-7">
                    <div
                      role="note"
                      aria-label={
                        pkg.savingsDisplay
                          ? `Special discount offer: ${pkg.discountLabel}, save ${pkg.savingsDisplay}`
                          : `Special discount offer: ${pkg.discountLabel}`
                      }
                      className="inline-flex max-w-full flex-wrap items-center gap-x-2.5 gap-y-1 rounded-r-full bg-gradient-to-r from-[#DC2626] via-[#E11D48] to-[#B91C1C] py-2 pl-4 pr-5 text-white shadow-[0_6px_18px_-4px_rgba(220,38,38,0.55)] sm:pl-5 md:pl-7"
                    >
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider sm:text-[13px]">
                        <Tag className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>{pkg.discountLabel}</span>
                      </span>
                      {pkg.savingsDisplay ? (
                        <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold text-white">
                          Save {pkg.savingsDisplay}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
                      isBest
                        ? "bg-white/15 text-slate-100"
                        : "border border-border bg-[#FAF9F6] text-slate-700"
                    )}
                  >
                    {pkg.includedRevisions}
                  </span>
                  {pkg.badge ? (
                    <span className="inline-flex items-center rounded-full bg-[#38BDF8]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#93C5FD]">
                      {pkg.badge}
                    </span>
                  ) : null}
                </div>

                <h2
                  className={cn(
                    "type-h3 mt-4",
                    isBest ? "text-white" : "text-foreground"
                  )}
                >
                  {pkg.name}
                </h2>
                <p
                  className={cn(
                    "type-body mt-2",
                    isBest ? "text-slate-200" : "text-slate-700"
                  )}
                >
                  {pkg.tagline}
                </p>

                <div
                  className={cn(
                    "mt-5 rounded-xl border p-4",
                    hasDiscount
                      ? isBest
                        ? "border-[#F87171]/45 bg-white/10"
                        : "border-[#FCA5A5] bg-[#FEF2F2]/65"
                      : isBest
                      ? "border-white/15 bg-white/10"
                      : "border-border bg-[#FAF9F6]"
                  )}
                >
                  {pkg.priceDisplay ? (
                    <div className="space-y-1.5">
                      {hasDiscount && pkg.originalPriceDisplay ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "text-sm font-semibold line-through decoration-2 decoration-[#EF4444]",
                              isBest ? "text-slate-300" : "text-slate-500"
                            )}
                          >
                            Was {pkg.originalPriceDisplay}
                          </span>
                          {pkg.savingsDisplay ? (
                            <span className="inline-flex items-center rounded-full bg-[#DC2626] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                              Save {pkg.savingsDisplay}
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <p
                          className={cn(
                            "text-2xl font-extrabold tracking-tight sm:text-3xl",
                            isBest ? "text-white" : "text-foreground"
                          )}
                        >
                          {pkg.priceDisplay}
                        </p>
                        <span
                          className={cn(
                            "text-xs font-normal",
                            isBest ? "text-slate-300" : "text-slate-600"
                          )}
                        >
                          one-time fee
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <p
                        className={cn(
                          "text-2xl font-extrabold tracking-tight",
                          isBest ? "text-white" : "text-foreground"
                        )}
                      >
                        Custom quote
                      </p>
                      <span
                        className={cn(
                          "text-xs font-normal",
                          isBest ? "text-slate-300" : "text-slate-600"
                        )}
                      >
                        written proposal after discovery
                      </span>
                    </div>
                  )}
                  <p
                    className={cn(
                      "type-small mt-1",
                      isBest ? "text-slate-300" : "text-slate-600"
                    )}
                  >
                    {pkg.estimatedTimeline}
                  </p>
                </div>

                <p
                  className={cn(
                    "type-small mt-4 font-semibold",
                    isBest ? "text-white" : "text-foreground"
                  )}
                >
                  Best for:{" "}
                  <span
                    className={cn(
                      "font-normal",
                      isBest ? "text-slate-200" : "text-slate-700"
                    )}
                  >
                    {pkg.bestFor}
                  </span>
                </p>

                <ul
                  className={cn(
                    "mt-4 space-y-2.5 text-[15px]",
                    isBest ? "text-slate-100" : "text-slate-700"
                  )}
                >
                  {pkg.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check
                        className={cn(
                          "mt-0.5 size-4 shrink-0",
                          isBest ? "text-[#60A5FA]" : "text-primary"
                        )}
                        aria-hidden="true"
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                {pkg.exclusions.length > 0 ? (
                  <p
                    className={cn(
                      "mt-4 rounded-xl p-3 text-xs leading-relaxed",
                      isBest
                        ? "bg-white/10 text-slate-200"
                        : "bg-[#F2F6FC] text-slate-700"
                    )}
                  >
                    {pkg.exclusions[0]}
                  </p>
                ) : null}
              </div>

              <div
                className={cn(
                  "mt-6 border-t pt-5",
                  isBest ? "border-white/15" : "border-border"
                )}
              >
                <InquiryTrigger
                  packageName={pkg.name}
                  cta={
                    pkg.priceDisplay
                      ? `Request ${pkg.name} proposal`
                      : "Request a quote"
                  }
                  featured={!isBest}
                  className={cn(
                    "min-h-[48px] h-auto w-full py-2.5",
                    isBest
                      ? "bg-white text-foreground hover:bg-slate-100 border-0"
                      : ""
                  )}
                />
              </div>
            </article>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => setShowAllMobile((v) => !v)}
          className="h-12 w-full rounded-xl border-slate-300 bg-white text-base font-semibold text-foreground"
        >
          <Layers className="size-4 text-primary" aria-hidden="true" />
          {showAllMobile ? "Focus one package tier" : `View all ${packages.length} packages side by side`}
        </Button>
      </div>

      <p className="type-small prose-width text-slate-700">
        Prices are a guide. Your written quote confirms the final scope and price.
      </p>

      {/* Feature Comparison: Per-package accordion cards on mobile, full matrix table on md+ */}
      {comparisonRows.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card md:rounded-[20px] md:p-6">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div>
              <h2 className="type-h3 text-foreground">Compare package features</h2>
              <p className="type-small mt-1 text-slate-600">
                All packages include mobile-friendly design and direct contact links. 50% to start, 50% before launch.
              </p>
            </div>
            <Button asChild variant="outline" size="default" className="min-h-[44px] w-full rounded-xl md:w-auto">
              <a href={pdfHref} download>
                <Download className="size-4" aria-hidden="true" />
                Download price guide (PDF)
              </a>
            </Button>
          </div>

          {/* Mobile feature accordions per package (zero horizontal squeeze) */}
          <div className="mt-5 space-y-2.5 md:hidden">
            {packages.map((p, idx) => (
              <details
                key={p.key}
                open={p.hasDiscount || idx === 2}
                className={cn(
                  "group rounded-xl border bg-[#FAF9F6] px-4 py-1.5",
                  p.hasDiscount ? "border-[#DC2626]/70 border-l-4 border-l-[#DC2626]" : "border-border"
                )}
              >
                <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{p.name}</span>
                    {p.hasDiscount && p.originalPriceDisplay ? (
                      <span className="text-xs font-medium text-slate-500 line-through">
                        {p.originalPriceDisplay}
                      </span>
                    ) : null}
                    <span>{p.priceDisplay ? ` · ${p.priceDisplay}` : " · Custom"}</span>
                    {p.hasDiscount && p.discountLabel ? (
                      <span className="rounded-full bg-[#DC2626] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                        {p.discountLabel}
                      </span>
                    ) : null}
                  </span>
                  <ChevronDown
                    className="size-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <dl className="divide-y divide-border/70 border-t border-border/70 pt-2 text-sm">
                  {comparisonRows.map((row) => (
                    <div key={row.label} className="flex items-center justify-between gap-3 py-2">
                      <dt className="text-slate-700">{row.label}</dt>
                      <dd className="shrink-0 font-semibold text-foreground">
                        {row.values[p.key] === "Yes" || row.values[p.key] === "✓"
                          ? "Included ✓"
                          : !row.values[p.key] || row.values[p.key] === "—" || row.values[p.key] === "-"
                          ? "Not included"
                          : row.values[p.key]}
                      </dd>
                    </div>
                  ))}
                </dl>
              </details>
            ))}
          </div>

          {/* Desktop/Tablet Comparison Matrix */}
          <div className="mt-5 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-slate-600">
                  <th className="py-3 pr-4 font-semibold">Feature</th>
                  {packages.map((p) => (
                    <th
                      key={p.key}
                      className="px-3 py-3 text-center font-semibold text-foreground"
                    >
                      <div className="inline-flex flex-col items-center gap-1">
                        <span>{p.name}</span>
                        {p.hasDiscount && p.discountLabel ? (
                          <span className="rounded-full bg-[#DC2626] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                            {p.discountLabel}
                          </span>
                        ) : null}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                <tr className="bg-[#FAF9F6]/70">
                  <td className="py-3 pr-4 font-semibold text-foreground">Development fee</td>
                  {packages.map((p) => (
                    <td key={p.key} className="px-3 py-3 text-center">
                      {p.hasDiscount && p.originalPriceDisplay ? (
                        <div className="flex flex-col items-center gap-0.5">
                          <span className="text-xs text-slate-500 line-through">
                            {p.originalPriceDisplay}
                          </span>
                          <span className="font-bold text-[#DC2626]">
                            {p.priceDisplay || "Custom quote"}
                          </span>
                          {p.savingsDisplay ? (
                            <span className="text-[11px] font-semibold text-[#DC2626]">
                              Save {p.savingsDisplay}
                            </span>
                          ) : null}
                        </div>
                      ) : (
                        <span className="font-semibold text-foreground">
                          {p.priceDisplay || "Custom quote"}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
                {comparisonRows.map((row) => (
                  <tr key={row.label}>
                    <td className="py-3 pr-4 font-medium text-foreground">
                      {row.label}
                    </td>
                    {packages.map((p) => {
                      const rawVal = row.values[p.key];
                      const val = !rawVal || rawVal === "—" || rawVal === "-" ? "No" : rawVal;
                      return (
                        <td
                          key={p.key}
                          className="px-3 py-3 text-center text-slate-700"
                        >
                          {val === "Yes" || val === "✓" ? (
                            <span className="font-bold text-primary">✓</span>
                          ) : (
                            val
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
