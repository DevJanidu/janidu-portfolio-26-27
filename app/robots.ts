import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/data";

const PRIVATE_DISALLOW = [
  "/api/",
  "/admin",
  "/admin/",
  "/login",
  "/forgot-password",
  "/resume.pdf",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "Bingbot",
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      },
      // Search & real-time retrieval crawlers (distinct from training bots)
      {
        userAgent: ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Applebot"],
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      },
      // Disallow bulk AI model training crawlers unless explicitly opted in
      {
        userAgent: ["GPTBot", "Google-Extended", "CCBot", "Bytespider", "anthropic-ai"],
        disallow: "/",
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
