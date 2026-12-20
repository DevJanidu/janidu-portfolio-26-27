"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { SnowfallEffect } from "@/components/snowfall-effect";
import {
  SiteContactProvider,
  type SiteContactInfo,
} from "@/components/site-contact-context";

const CHROMELESS_PREFIXES = ["/admin", "/login", "/forgot-password"];

export function SiteChrome({
  children,
  showReviewsNav = false,
  verifiedSocials = [],
  contact,
  snowfallThemeEnabled = false,
}: {
  children: React.ReactNode;
  showReviewsNav?: boolean;
  verifiedSocials?: Array<{ label: string; url: string }>;
  contact?: SiteContactInfo;
  snowfallThemeEnabled?: boolean;
}) {
  const pathname = usePathname();
  const isChromeless = CHROMELESS_PREFIXES.some(
    (prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`)
  );

  if (isChromeless) {
    return <>{children}</>;
  }

  return (
    <SiteContactProvider value={contact}>
      <div className={snowfallThemeEnabled ? "snowfall-theme" : undefined}>
        {snowfallThemeEnabled ? <SnowfallEffect /> : null}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-primary-foreground"
        >
          Skip to main content
        </a>
        <Navbar showReviewsNav={showReviewsNav} />
        <main id="main-content">{children}</main>
        <Footer showReviewsNav={showReviewsNav} verifiedSocials={verifiedSocials} />
      </div>
    </SiteContactProvider>
  );
}