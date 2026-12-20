import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { MotionConfig } from "framer-motion";
import "./globals.css";
import { profile, siteUrl } from "@/lib/data";
import { getPublishedReviews, MIN_REVIEWS_FOR_PRIMARY_NAV } from "@/lib/reviews";
import {
  getPublicRegionalPricing,
  getPublicServices,
  getPublicSiteSettings,
} from "@/lib/cms/queries";
import { SiteChrome } from "@/components/site-chrome";
import { JsonLd } from "@/components/json-ld";
import { Analytics } from "@/components/analytics";
import { formatWhatsappHref } from "@/lib/utils";
import { buildSiteGraphJsonLd } from "@/lib/seo/schema";
import { getPriceRegion } from "@/lib/pricing/regions";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const defaultTitle =
  "Freelance Web Developer in Kandy, Sri Lanka | JaniduDev Studio";
const defaultDescription =
  "JaniduDev Studio is an independent web development and custom software studio founded by Janidu Dhakshitha Yapa in Kandy, Sri Lanka, serving Sri Lankan and international small businesses.";

const googleVerificationToken = (process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "")
  .replace(/^NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=/i, "")
  .trim();
const bingVerificationToken = (process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || "")
  .replace(/^NEXT_PUBLIC_BING_SITE_VERIFICATION=/i, "")
  .trim();
const verification: NonNullable<Metadata["verification"]> = {};
if (googleVerificationToken) {
  verification.google = googleVerificationToken;
}
if (bingVerificationToken) {
  verification.other = {
    "msvalidate.01": bingVerificationToken,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSiteSettings().catch(() => null);
  const titleDefault = settings?.defaultSeoTitle?.trim() || defaultTitle;
  const description =
    settings?.defaultSeoDescription?.trim() || defaultDescription;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: titleDefault,
      template: `%s | ${profile.publicName}`,
    },
    description,
    applicationName: profile.publicName,
    authors: [{ name: profile.name, url: `${siteUrl}/about` }],
    creator: profile.name,
    publisher: profile.publicName,
    category: "technology",
    openGraph: {
      type: "website",
      url: `${siteUrl}/`,
      title: titleDefault,
      description,
      siteName: profile.publicName,
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: titleDefault,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    formatDetection: { email: false, address: false, telephone: false },
    referrer: "strict-origin-when-cross-origin",
    ...(Object.keys(verification).length > 0 ? { verification } : {}),
    other: { "darkreader-lock": "true" },
  };
}

export const viewport: Viewport = {
  themeColor: "#FAF9F6",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [reviews, settings, services, regionalPricing, priceRegion] = await Promise.all([
    getPublishedReviews().catch(() => []),
    getPublicSiteSettings().catch(() => null),
    getPublicServices().catch(() => []),
    getPublicRegionalPricing().catch(() => null),
    getPriceRegion(),
  ]);

  const showReviewsNav = reviews.length >= MIN_REVIEWS_FOR_PRIMARY_NAV;
  const verifiedSocials = Array.isArray(settings?.otherSocialsJson)
    ? settings.otherSocialsJson.filter((s) => s?.label && s?.url)
    : [];
  const whatsapp = settings?.publicWhatsapp?.trim() || profile.whatsapp;
  const whatsappHref = formatWhatsappHref(whatsapp) || profile.whatsappHref;
  const email = settings?.publicEmail?.trim() || profile.email;
  const linkedinUrl = settings?.linkedinUrl?.trim() || profile.socials.linkedin;

  const siteGraphJsonLd = buildSiteGraphJsonLd({
    email,
    whatsapp,
    linkedinUrl,
    otherSocials: verifiedSocials,
    description: settings?.defaultSeoDescription,
    services,
    regionalPricing,
    priceRegion,
  });

  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-dvh" suppressHydrationWarning>
        <JsonLd data={siteGraphJsonLd} />
        <MotionConfig reducedMotion="user">
          <SiteChrome
            showReviewsNav={showReviewsNav}
            verifiedSocials={verifiedSocials}
            contact={{ whatsapp, whatsappHref }}
            snowfallThemeEnabled={Boolean(settings?.snowfallThemeEnabled ?? true)}
          >
            {children}
          </SiteChrome>
        </MotionConfig>
        <Analytics />
      </body>
    </html>
  );
}
