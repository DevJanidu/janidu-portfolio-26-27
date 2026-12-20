import Link from "next/link";
import { ArrowUpRight, ChevronDown, Linkedin, Snowflake } from "lucide-react";
import { profile } from "@/lib/data";
import { useSiteContact } from "@/components/site-contact-context";

const exploreLinks = [
  { href: "/about", label: "About Janidu & Studio" },
  { href: "/services", label: "Services & Industries" },
  { href: "/web-development-kandy", label: "Web Development in Kandy" },
  { href: "/web-development-sri-lanka", label: "Web Development in Sri Lanka" },
  { href: "/pricing", label: "Packages & Pricing" },
  { href: "/insights", label: "Guides & Insights" },
  { href: "/contact", label: "Contact & Enquiry" },
];

export function Footer({
  showReviewsNav = false,
  verifiedSocials = [],
  snowfallAvailable = false,
  snowOn = false,
  onToggleSnow,
}: {
  showReviewsNav?: boolean;
  verifiedSocials?: Array<{ label: string; url: string }>;
  snowfallAvailable?: boolean;
  snowOn?: boolean;
  onToggleSnow?: () => void;
}) {
  const { whatsapp, whatsappHref } = useSiteContact();
  const year = new Date().getFullYear();

  const reviewLink = showReviewsNav
    ? { href: "/reviews", label: "Client reviews" }
    : { href: "/reviews#leave-a-review", label: "Leave a client review" };

  return (
    <footer className="border-t border-border bg-white">
      <div className="container py-8 md:py-16">
        <div className="grid gap-6 md:grid-cols-[1.3fr_1fr_1fr] md:gap-10">
          <div>
            <p className="text-base font-bold tracking-tight text-foreground">
              {profile.publicName}
            </p>
            <p className="type-small prose-width mt-2 text-slate-700">
              {profile.clientMarkets}
            </p>
            {snowfallAvailable && onToggleSnow ? (
              <button
                type="button"
                onClick={onToggleSnow}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-background px-3.5 text-sm font-medium text-foreground transition-transform hover:bg-secondary active:scale-[0.98]"
              >
                <Snowflake className="size-4 text-primary" aria-hidden="true" />
                <span>Winter snow: {snowOn ? "On" : "Off"}</span>
              </button>
            ) : null}
          </div>

          {/* Explore: accordion on mobile, always expanded column on md+ */}
          <div className="border-t border-border pt-4 md:border-t-0 md:pt-0">
            <details className="group md:hidden">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between text-sm font-semibold uppercase tracking-[0.08em] text-foreground [&::-webkit-details-marker]:hidden">
                <span>Explore</span>
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <ul className="mt-1 grid grid-cols-1 gap-0.5 text-[15px] text-slate-700">
                {[...exploreLinks, reviewLink].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="flex min-h-[44px] items-center transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>

            <div className="hidden md:block">
              <p className="section-label text-foreground">Explore</p>
              <ul className="mt-3 space-y-1 text-[15px] text-slate-700">
                {[...exploreLinks, reviewLink].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-[44px] items-center transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Direct Contact: accordion on mobile, always expanded column on md+ */}
          <div className="border-t border-border pt-4 md:border-t-0 md:pt-0">
            <details className="group md:hidden">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between text-sm font-semibold uppercase tracking-[0.08em] text-foreground [&::-webkit-details-marker]:hidden">
                <span>Direct contact</span>
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <ul className="mt-1 space-y-0.5 text-[15px] text-slate-700">
                <li>
                  <a
                    href={`mailto:${profile.email}`}
                    className="flex min-h-[44px] items-center transition-colors hover:text-foreground"
                  >
                    {profile.email}
                  </a>
                </li>
                <li>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] items-center transition-colors hover:text-foreground"
                  >
                    WhatsApp: {whatsapp}
                  </a>
                </li>
                <li className="flex min-h-[44px] items-center">{profile.location}</li>
                <li>
                  <a
                    href={profile.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 font-medium text-foreground transition-colors hover:text-primary"
                  >
                    <Linkedin className="size-4" aria-hidden="true" />
                    <span>LinkedIn</span>
                  </a>
                </li>
                {verifiedSocials.map((s) => (
                  <li key={`${s.label}-${s.url}`}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1 font-medium text-foreground transition-colors hover:text-primary"
                    >
                      <span>{s.label}</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </details>

            <div className="hidden md:block">
              <p className="section-label text-foreground">Direct contact</p>
              <ul className="mt-3 space-y-1 text-[15px] text-slate-700">
                <li>
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-foreground"
                  >
                    {profile.email}
                  </a>
                </li>
                <li>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center transition-colors hover:text-foreground"
                  >
                    WhatsApp: {whatsapp}
                  </a>
                </li>
                <li className="flex min-h-[44px] items-center">{profile.location}</li>
                <li className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={profile.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-foreground transition-colors hover:text-primary"
                  >
                    <Linkedin className="size-4" aria-hidden="true" />
                    <span>LinkedIn</span>
                  </a>
                  {verifiedSocials.map((s) => (
                    <a
                      key={`${s.label}-${s.url}`}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1 text-foreground transition-colors hover:text-primary"
                    >
                      <span>{s.label}</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  ))}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-border pt-6 text-sm text-slate-600 sm:flex-row sm:items-center">
          <p>
            &copy; {year} {profile.publicName} (operated by {profile.firstName}, solo freelance web developer).
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/terms" className="inline-flex min-h-[44px] items-center transition-colors hover:text-foreground">
              Terms of Service
            </Link>
            <Link href="/refund-policy" className="inline-flex min-h-[44px] items-center transition-colors hover:text-foreground">
              Refund Policy
            </Link>
            <Link href="/privacy-policy" className="inline-flex min-h-[44px] items-center transition-colors hover:text-foreground">
              Privacy Policy
            </Link>
            <Link href="/data-deletion" className="inline-flex min-h-[44px] items-center transition-colors hover:text-foreground">
              Data Deletion
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
