import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Check,
  ChevronRight,
  Compass,
  Feather,
  Layers,
  Scissors,
  Sparkles,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { PublicCategory, PublicService } from "@/lib/cms/queries";
import { SectionHeading } from "@/components/section-heading";

interface DynamicCategoriesSectionProps {
  categories: PublicCategory[];
  services: Array<PublicService & { resolvedPriceDisplay?: string | null }>;
  showServicesSection: boolean;
  customSections: Array<{
    id: string;
    templateType: string;
    title: string;
    contentJson: Record<string, unknown>;
  }>;
}

const INDUSTRY_ICONS: Record<string, LucideIcon> = {
  "tourism-hospitality": Compass,
  "food-catering": UtensilsCrossed,
  salons: Scissors,
  "creative-editorial": Feather,
  "web-apps-software": Layers,
  "professional-services": Briefcase,
};

export function DynamicCategoriesSection({
  categories,
  services,
  showServicesSection,
  customSections,
}: DynamicCategoriesSectionProps) {
  const extraCustomSections = customSections.filter(
    (s) =>
      ![
        "hero",
        "process",
        "about",
        "contact",
        "live_showcase",
        "featured_projects",
        "reviews",
        "announcement",
      ].includes(s.templateType)
  );

  return (
    <>
      {categories.length > 0 && (
        <section className="section-pad border-t border-slate-200/70 bg-[#F2F6FC]">
          <div className="container">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <SectionHeading
                label="Industries"
                title="Explore websites by industry"
                description="Browse published categories managed dynamically in the studio portfolio."
              />
              <Link
                href="/services"
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                <span>All services &amp; industries</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid auto-rows-fr grid-cols-1 gap-4 min-[360px]:grid-cols-2 md:gap-6 lg:grid-cols-3">
              {categories.map((cat) => {
                const Icon = INDUSTRY_ICONS[cat.slug] || Sparkles;
                return (
                  <Link
                    key={cat.id}
                    href={`/categories/${cat.slug}`}
                    className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card transition-all duration-150 hover:border-primary/40 hover:shadow-elevated active:scale-[0.98] md:rounded-[20px] md:p-6"
                  >
                    <div>
                      <div className="flex size-10 items-center justify-center rounded-xl bg-accent text-primary">
                        <Icon className="size-5" aria-hidden="true" />
                      </div>
                      <h3 className="type-h3 mt-2.5 text-foreground group-hover:text-primary">
                        {cat.name}
                      </h3>
                      {cat.description ? (
                        <p className="type-small mt-1.5 line-clamp-1 text-slate-700">
                          {cat.description}
                        </p>
                      ) : null}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-sm font-semibold text-primary">
                      <span className="text-slate-700">
                        {cat.projectCount}{" "}
                        {cat.projectCount === 1 ? "project" : "projects"}
                      </span>
                      <ChevronRight
                        className="size-4 text-primary transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {showServicesSection && services.length > 0 && (
        <section id="services" className="section-pad border-t border-border bg-white">
          <div className="container">
            <SectionHeading
              label="Services"
              title="How I can help your business"
            />

            <div className="mt-8 grid auto-rows-fr grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
              {services.map((svc) => (
                <div
                  key={svc.id}
                  className="flex flex-col justify-between gap-5 rounded-2xl border border-border bg-[#FAF9F6] p-5 md:rounded-[20px] md:p-6"
                >
                  <div>
                    <h3 className="type-h3 text-foreground">{svc.name}</h3>
                    {svc.startingPrice ? (
                      <p className="mt-1 text-sm font-semibold text-primary">
                        From {svc.currency} {svc.startingPrice}
                      </p>
                    ) : null}
                    {svc.deliveryEstimate ? (
                      <p className="type-small mt-0.5 text-slate-600">
                        Estimated delivery: {svc.deliveryEstimate}
                      </p>
                    ) : null}
                    {svc.description ? (
                      <p className="type-body mt-2.5 text-slate-700">{svc.description}</p>
                    ) : null}
                    {svc.features.length > 0 ? (
                      <ul className="mt-4 space-y-2 text-[15px] text-slate-700">
                        {svc.features.map((feat, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                  <Link
                    href={svc.ctaHref || "/#contact"}
                    className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover active:scale-[0.98]"
                  >
                    {svc.ctaLabel || "Start a project"}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {extraCustomSections.map((sec) => {
        const heading = String(sec.contentJson?.heading || sec.title || "");
        const body = String(sec.contentJson?.body || "");
        const ctaLabel = String(sec.contentJson?.ctaLabel || "");
        const ctaHref = String(sec.contentJson?.ctaHref || "/#contact");

        return (
          <section key={sec.id} className="section-pad border-t border-border bg-white">
            <div className="container max-w-4xl text-center">
              <h2 className="type-h2 text-foreground">{heading}</h2>
              {body ? (
                <p className="type-lead prose-width mx-auto mt-3 text-slate-700">
                  {body}
                </p>
              ) : null}
              {ctaLabel ? (
                <Link
                  href={ctaHref}
                  className="mt-6 inline-flex h-12 items-center justify-center rounded-xl bg-primary px-6 text-base font-semibold text-white hover:bg-primary-hover"
                >
                  {ctaLabel}
                </Link>
              ) : null}
            </div>
          </section>
        );
      })}
    </>
  );
}
