import Link from "next/link";
import { Info } from "lucide-react";
import { PricingInteractiveTiers } from "@/components/pricing/pricing-interactive-tiers";
import { InquiryDialogProvider } from "@/components/pricing/inquiry-dialog";
import {
  resolveRegionPackages,
  type PriceRegionCode,
} from "@/lib/pricing/regions";
import type { RegionalPricingConfig } from "@/lib/regional-pricing";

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
      <div className="space-y-8 md:space-y-10">
        <PricingInteractiveTiers
          packages={packages}
          comparisonRows={comparisonRows}
          pdfHref={pdfHref}
        />

        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-[#F2F6FC] p-5 md:rounded-[20px] md:p-6">
            <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
              <Info className="size-4 shrink-0 text-primary" aria-hidden="true" />
              Domain, Hosting &amp; Maintenance (Separate)
            </h3>
            <p className="type-small leading-relaxed text-slate-700">
              {config.hostingNote}
            </p>
            <p className="type-small leading-relaxed text-slate-700">
              {config.maintenanceNote}
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-[#F2F6FC] p-5 md:rounded-[20px] md:p-6">
            <h3 className="text-lg font-bold text-foreground">
              Commercial Terms &amp; Refund Formula
            </h3>
            <p className="type-small leading-relaxed text-slate-700">
              Standard payment split is 50% advance after written agreement and 50% prior to public
              launch. Every project starts with a written proposal.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                href="/terms"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-primary hover:border-primary/40"
              >
                Terms of Service &rarr;
              </Link>
              <Link
                href="/refund-policy"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-primary hover:border-primary/40"
              >
                Refund Policy &rarr;
              </Link>
              <Link
                href="/services/creative-services"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-primary hover:border-primary/40"
              >
                Creative Services &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </InquiryDialogProvider>
  );
}
