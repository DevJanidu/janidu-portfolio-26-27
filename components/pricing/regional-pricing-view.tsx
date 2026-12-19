import Link from "next/link";
import { Check, Download, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  InquiryDialogProvider,
  InquiryTrigger,
} from "@/components/pricing/inquiry-dialog";
import {
  resolveRegionPackages,
  type PriceRegionCode,
} from "@/lib/pricing/regions";
import type { RegionalPricingConfig } from "@/lib/regional-pricing";
import { cn } from "@/lib/utils";

export function RegionalPricingView({
  config,
  region,
  pdfHref = "/api/pricing/pdf",
}: {
  config: RegionalPricingConfig;
  region: PriceRegionCode;
  pdfHref?: string;
}) {
  const packages = resolveRegionPackages(config, region);
  const comparisonRows = config.comparisonRows || [];

  return (
    <InquiryDialogProvider>
      <div className="space-y-10">
        {/* Top Action Row (Download Price Guide aligned to content width) */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Button asChild variant="outline" size="lg">
            <a href={pdfHref} download>
              <Download className="size-4" aria-hidden="true" />
              Download price guide (PDF)
            </a>
          </Button>
        </div>

        {/* Package Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          {packages.map((pkg) => (
            <article
              key={pkg.key}
              className={cn(
                "flex flex-col justify-between rounded-2xl border bg-surface p-6 shadow-card sm:p-8",
                pkg.badge ? "border-primary/40" : "border-border"
              )}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant={pkg.badge ? "default" : "outline"}>
                    {pkg.includedRevisions}
                  </Badge>
                  {pkg.badge && <Badge variant="accent">{pkg.badge}</Badge>}
                </div>

                <h2 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
                  {pkg.name}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">{pkg.tagline}</p>

                <div className="mt-5 rounded-xl border border-border bg-background p-4">
                  {pkg.priceDisplay ? (
                    <p className="text-2xl font-semibold tracking-tight text-foreground">
                      {pkg.priceDisplay}
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        one-time fee
                      </span>
                    </p>
                  ) : (
                    <p className="text-xl font-semibold tracking-tight text-foreground">
                      Custom quote
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        written proposal after discovery
                      </span>
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {pkg.estimatedTimeline}
                  </p>
                </div>

                <p className="mt-4 text-xs font-medium text-foreground/80">
                  Best for:{" "}
                  <span className="font-normal text-muted-foreground">
                    {pkg.bestFor}
                  </span>
                </p>

                <ul className="mt-4 space-y-2 text-sm text-foreground/90">
                  {pkg.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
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
                  packageName={pkg.name}
                  cta={
                    pkg.priceDisplay
                      ? `Request ${pkg.name} proposal`
                      : "Request a quote"
                  }
                  featured={Boolean(pkg.badge)}
                  className="w-full"
                />
              </div>
            </article>
          ))}
        </div>

        <p className="text-sm text-muted-foreground">
          Prices are a guide. Your written quote confirms the final scope and price.
        </p>

        {/* Comparison Table */}
        {comparisonRows.length > 0 && (
          <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-foreground">
                  Compare Package Features
                </h2>
                <p className="text-xs text-muted-foreground">
                  All packages include mobile-friendly design and direct contact links. 50% to start, 50% before launch.
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <a href={pdfHref} download>
                  <Download className="size-3.5" aria-hidden="true" />
                  Download price guide (PDF)
                </a>
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2.5 pr-4 font-semibold">Feature</th>
                    {packages.map((p) => (
                      <th
                        key={p.key}
                        className="px-3 py-2.5 text-center font-semibold text-foreground"
                      >
                        {p.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {comparisonRows.map((row) => (
                    <tr key={row.label}>
                      <td className="py-2.5 pr-4 font-medium text-foreground">
                        {row.label}
                      </td>
                      {packages.map((p) => {
                        const val = row.values[p.key] || "—";
                        return (
                          <td
                            key={p.key}
                            className="px-3 py-2.5 text-center text-muted-foreground"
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

        {/* Separate Hosting, Maintenance & Policy Disclosures */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-6 space-y-2">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Info className="size-4 text-primary" />
              Domain, Hosting &amp; Maintenance (Separate)
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {config.hostingNote}
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {config.maintenanceNote}
            </p>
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
              <Link href="/terms" className="hover:underline">
                Terms of Service →
              </Link>
              <Link href="/refund-policy" className="hover:underline">
                Refund &amp; Cancellation Policy →
              </Link>
              <Link href="/services/creative-services" className="hover:underline">
                Creative Services (Custom Quote) →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </InquiryDialogProvider>
  );
}