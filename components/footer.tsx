import Link from "next/link";
import { ArrowUpRight, Linkedin } from "lucide-react";
import { profile } from "@/lib/data";
import { useSiteContact } from "@/components/site-contact-context";

export function Footer({
  showReviewsNav = false,
  verifiedSocials = [],
}: {
  showReviewsNav?: boolean;
  verifiedSocials?: Array<{ label: string; url: string }>;
}) {
  const { whatsapp, whatsappHref } = useSiteContact();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="container py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <p className="text-base font-semibold tracking-tight text-foreground">
              {profile.publicName}
            </p>
            <p className="mt-2 max-w-md text-[15px] leading-relaxed text-muted-foreground">
              {profile.clientMarkets}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-foreground">
              Explore
            </p>
            <ul className="mt-3 space-y-2 text-[15px] text-muted-foreground">
              <li>
                <Link href="/about" className="transition-colors hover:text-foreground">
                  About Janidu &amp; Studio
                </Link>
              </li>
              <li>
                <Link href="/services" className="transition-colors hover:text-foreground">
                  Services &amp; Industries
                </Link>
              </li>
              <li>
                <Link href="/web-development-kandy" className="transition-colors hover:text-foreground">
                  Web Development in Kandy
                </Link>
              </li>
              <li>
                <Link href="/web-development-sri-lanka" className="transition-colors hover:text-foreground">
                  Web Development in Sri Lanka
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="transition-colors hover:text-foreground">
                  Packages &amp; Pricing
                </Link>
              </li>
              <li>
                <Link href="/insights" className="transition-colors hover:text-foreground">
                  Guides &amp; Insights
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-foreground">
                  Contact &amp; Enquiry
                </Link>
              </li>
              {showReviewsNav ? (
                <li>
                  <Link href="/reviews" className="transition-colors hover:text-foreground">
                    Client reviews
                  </Link>
                </li>
              ) : (
                <li>
                  <Link href="/reviews#leave-a-review" className="transition-colors hover:text-foreground">
                    Leave a client review
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-foreground">
              Direct contact
            </p>
            <ul className="mt-3 space-y-2 text-[15px] text-muted-foreground">
              <li>
                <a href={`mailto:${profile.email}`} className="transition-colors hover:text-foreground">
                  {profile.email}
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-foreground"
                >
                  WhatsApp: {whatsapp}
                </a>
              </li>
              <li>{profile.location}</li>
              <li className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={profile.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-foreground transition-colors hover:text-primary"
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
                    className="inline-flex items-center gap-1 text-foreground transition-colors hover:text-primary"
                  >
                    <span>{s.label}</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                ))}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center">
          <p>
            &copy; {year} {profile.publicName} (operated by {profile.firstName}, solo freelance web developer).
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/terms" className="transition-colors hover:text-foreground">
              Terms of Service
            </Link>
            <Link href="/refund-policy" className="transition-colors hover:text-foreground">
              Refund Policy
            </Link>
            <Link href="/privacy-policy" className="transition-colors hover:text-foreground">
              Privacy Policy
            </Link>
            <Link href="/data-deletion" className="transition-colors hover:text-foreground">
              Data Deletion
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
