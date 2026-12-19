"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Globe, Info } from "lucide-react";
import {
  formatRegionalPrice,
  MARKET_LIST,
  normalizeMarketCode,
  PACKAGE_DEFINITIONS,
  SUPPORTED_MARKETS,
  type MarketCode,
  type RegionalPricingConfig,
} from "@/lib/regional-pricing";
import { Badge } from "@/components/ui/badge";
import {
  InquiryDialogProvider,
  InquiryTrigger,
} from "@/components/pricing/inquiry-dialog";
import { cn } from "@/lib/utils";

const REGION_STORAGE_KEY = "jd_region_pref";

export function RegionalPricingView({ config }: { config: RegionalPricingConfig }) {
  // Neutral initial state avoids SSR/client hydration mismatch and prevents CDN cache leakage
  const [selectedMarket, setSelectedMarket] = useState<MarketCode | "INTL">("INTL");
  const [detectedNote, setDetectedNote] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function initRegion() {
      try {
        const saved = window.localStorage.getItem(REGION_STORAGE_KEY);
        if (saved === "INTL") return;
        const parsedSaved = normalizeMarketCode(saved);
        if (parsedSaved) {
          if (!cancelled) setSelectedMarket(parsedSaved);
          return;
        }
      } catch {
        // Ignore storage errors
      }
      try {
        const r = await fetch("/api/region", { cache: "no-store" });
        const data = await r.json();
        if (cancelled) return;
        const suggested = normalizeMarketCode(data?.suggestedMarket);
        if (suggested) {
          setSelectedMarket(suggested);
          setDetectedNote(`Suggested from your approximate region (${SUPPORTED_MARKETS[suggested].name}). You can switch markets anytime.`);
        }
      } catch {
        // Fallback safely to neutral International view
      }
    }
    void initRegion();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleSelectMarket(next: MarketCode | "INTL") {
    setSelectedMarket(next);
    setDetectedNote(null);
    try {
      window.localStorage.setItem(REGION_STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  }

  const activeMarketCode: MarketCode | null = selectedMarket === "INTL" ? null : selectedMarket;

  return (
    <InquiryDialogProvider>
      <div className="space-y-10">
        {/* Market Selector Bar */}
        <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 space-y-4">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-start gap-2.5">
              <Globe className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-foreground">Select your market</p>
                <p className="text-xs text-muted-foreground">
                  Fixed market prices are set independently per region (no automatic currency conversion). Prices shown are informational; your written quotation confirms the final agreed scope, currency, and price.
                </p>
              </div>
            </div>

            <div role="group" aria-label="Select pricing market" className="flex flex-wrap gap-1.5">
              {MARKET_LIST.map((m) => (
                <button
                  key={m.code}
                  type="button"
                  onClick={() => handleSelectMarket(m.code)}
                  aria-pressed={selectedMarket === m.code}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                    selectedMarket === m.code
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  )}
                >
                  {m.name} ({m.currency})
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleSelectMarket("INTL")}
                aria-pressed={selectedMarket === "INTL"}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                  selectedMarket === "INTL"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                )}
              >
                Other / International
              </button>
            </div>
          </div>

          {detectedNote && (
            <p className="text-xs text-muted-foreground">{detectedNote}</p>
          )}
        </div>

        {/* Package Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          {PACKAGE_DEFINITIONS.map((pkg) => {
            const rawAmount = activeMarketCode
              ? config.packages[pkg.key]?.[activeMarketCode]
              : null;
            const formattedPrice = pkg.alwaysCustomQuote
              ? null
              : formatRegionalPrice(rawAmount, activeMarketCode);
            const marketLabel = activeMarketCode
              ? `${SUPPORTED_MARKETS[activeMarketCode].name} · ${SUPPORTED_MARKETS[activeMarketCode].currency}`
              : "International";

            return (
              <article
                key={pkg.key}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border bg-surface p-6 shadow-card sm:p-8",
                  pkg.badge ? "border-primary/40" : "border-border"
                )}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={pkg.badge ? "default" : "outline"}>{pkg.includedRevisions}</Badge>
                    {pkg.badge && <Badge variant="accent">{pkg.badge}</Badge>}
                  </div>

                  <h2 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
                    {pkg.name}
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">{pkg.tagline}</p>

                  <div className="mt-5 rounded-xl border border-border bg-background p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      {marketLabel}
                    </p>
                    {formattedPrice ? (
                      <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
                        {formattedPrice}
                        <span className="ml-2 text-xs font-normal text-muted-foreground">
                          one-time development fee
                        </span>
                      </p>
                    ) : (
                      <p className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                        Request a quote
                        <span className="ml-2 text-xs font-normal text-muted-foreground">
                          written proposal after discovery
                        </span>
                      </p>
                    )}
                    <p className="mt-1 text-xs text-muted-foreground">{pkg.estimatedTimeline}</p>
                  </div>

                  <p className="mt-4 text-xs font-medium text-foreground/80">
                    Best for: <span className="font-normal text-muted-foreground">{pkg.bestFor}</span>
                  </p>

                  <ul className="mt-4 space-y-2 text-sm text-foreground/90">
                    {pkg.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  {pkg.exclusions.length > 0 && (
                    <p className="mt-4 rounded-lg bg-secondary/60 p-3 text-xs leading-relaxed text-muted-foreground">
                      {pkg.exclusions[0]}
                    </p>
                  )}
                </div>

                <div className="mt-6 pt-5 border-t border-border">
                  <InquiryTrigger
                    packageName={`${pkg.name} (${marketLabel})`}
                    cta={formattedPrice ? `Request ${pkg.name} proposal` : "Request a quote"}
                    featured={Boolean(pkg.badge)}
                    className="w-full"
                  />
                </div>
              </article>
            );
          })}
        </div>

        {/* Separate Hosting, Maintenance & Policy Disclosures */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-6 space-y-2">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Info className="size-4 text-primary" />
              Domain, Hosting &amp; Maintenance (Separate)
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{config.hostingNote}</p>
            <p className="text-sm text-muted-foreground leading-relaxed">{config.maintenanceNote}</p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 space-y-2">
            <h3 className="text-base font-semibold text-foreground">
              Commercial Terms &amp; Refund Formula
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Standard payment split is 50% advance after written agreement and 50% prior to public
              launch. No online checkout or instant billing—every project starts with a written proposal.
            </p>
            <div className="flex flex-wrap gap-3 pt-2 text-xs font-semibold text-primary">
              <Link href="/terms" className="hover:underline">Terms of Service →</Link>
              <Link href="/refund-policy" className="hover:underline">Refund &amp; Cancellation Policy →</Link>
              <Link href="/services/creative-services" className="hover:underline">Creative Services (Custom Quote) →</Link>
            </div>
          </div>
        </div>
      </div>
    </InquiryDialogProvider>
  );
}

