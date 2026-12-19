import type { Metadata } from "next";
import { profile, siteUrl } from "@/lib/data";

export interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  noindex?: boolean;
  ogType?: "website" | "article" | "profile";
  publishedTime?: string;
  modifiedTime?: string;
}

export function canonicalUrl(path: string): string {
  if (!path || path === "/") return `${siteUrl}/`;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl}${normalized}`;
}

export function buildPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  noindex = false,
  ogType = "website",
  publishedTime,
  modifiedTime,
}: PageMetadataOptions): Metadata {
  const url = canonicalUrl(path);
  const fullTitle = absoluteTitle ? title : `${title} | ${profile.publicName}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    robots: noindex
      ? { index: false, follow: false }
      : {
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
    openGraph: {
      type: ogType,
      url,
      title: fullTitle,
      description,
      siteName: profile.publicName,
      locale: "en_US",
      ...(ogType === "article" && publishedTime ? { publishedTime } : {}),
      ...(ogType === "article" && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}
