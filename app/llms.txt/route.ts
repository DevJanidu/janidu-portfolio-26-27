import { NextResponse } from "next/server";
import { INDUSTRY_PAGES, profile, SERVICE_PILLARS, siteUrl } from "@/lib/data";
import { INSIGHTS_ARTICLES } from "@/lib/insights-data";
import {
  getPublicCategories,
  getPublicFaqs,
  getPublicProjects,
  getPublicRegionalPricing,
  getPublicServices,
  getPublicSiteSettings,
} from "@/lib/cms/queries";
import {
  formatRegionalPrice,
  MARKET_LIST,
  PACKAGE_DEFINITIONS,
} from "@/lib/regional-pricing";

export const revalidate = 3600;

export async function GET() {
  const [settings, categories, projects, dbServices, regionalPricing, dbFaqs] = await Promise.all([
    getPublicSiteSettings().catch(() => null),
    getPublicCategories().catch(() => []),
    getPublicProjects().catch(() => []),
    getPublicServices().catch(() => []),
    getPublicRegionalPricing().catch(() => null),
    getPublicFaqs().catch(() => []),
  ]);

  const email = settings?.publicEmail?.trim() || profile.email;
  const whatsapp = settings?.publicWhatsapp?.trim() || profile.whatsapp;
  const linkedin = settings?.linkedinUrl?.trim() || profile.socials.linkedin;

  const lines: string[] = [
    `# ${profile.publicName}`,
    "",
    `> Independent freelance web development and custom software studio founded by ${profile.name} in Kandy, Central Province, Sri Lanka. Serving businesses across Kandy, Sri Lanka, Australia, the United States, the United Kingdom, and worldwide.`,
    "",
    "## Verified Studio & Founder Identity",
    `- Brand Name: ${profile.publicName}`,
    `- Founder: ${profile.name} (${profile.education.degree}, ${profile.education.institution})`,
    `- Location: ${profile.location}`,
    `- Official Website: ${siteUrl}/`,
    `- Email: ${email}`,
    `- WhatsApp: ${whatsapp}`,
    `- LinkedIn: ${linkedin}`,
    "- Languages: English, Sinhala",
    "- Core Stack: Next.js, React, TypeScript, Node.js, PostgreSQL, Tailwind CSS",
    "",
    "## Key Canonical Pages",
    `- [Homepage](${siteUrl}/): Studio overview, portfolio showcase, 10-step process, FAQs, and enquiry form`,
    `- [About Founder & Studio](${siteUrl}/about): Verified founder background, qualifications, and technical capabilities`,
    `- [Services & Industries](${siteUrl}/services): Website Development, Business Software Solutions, and Creative Services`,
    `- [Web Development in Kandy](${siteUrl}/web-development-kandy): Local website and software development services in Kandy, Central Province`,
    `- [Web Development in Sri Lanka](${siteUrl}/web-development-sri-lanka): Nationwide Next.js web development and custom business software across Sri Lanka`,
    `- [Regional Website Packages & Pricing](${siteUrl}/pricing): Transparent scopes for LKR, AUD, USD, and GBP markets`,
    `- [Insights & Practical Guides](${siteUrl}/insights): Original guides on Sri Lankan website costs, hiring, and architecture`,
    `- [Contact & Quotation Intake](${siteUrl}/contact): Direct email, WhatsApp, and structured project enquiry form`,
    `- [Verified Client Reviews](${siteUrl}/reviews): Verified project feedback`,
    "",
    "## Core Service Pillars",
    ...SERVICE_PILLARS.map(
      (s) => `- [${s.title}](${siteUrl}/services/${s.slug}): ${s.tagline}`
    ),
    "",
    "## Industries Served",
    ...INDUSTRY_PAGES.map(
      (i) => `- [${i.name}](${siteUrl}/industries/${i.slug}): ${i.description}`
    ),
    "",
    "## Published Guides & Insights",
    ...INSIGHTS_ARTICLES.map(
      (a) => `- [${a.title}](${siteUrl}/insights/${a.slug}): ${a.description}`
    ),
  ];

  if (dbServices.length > 0) {
    lines.push("", "## Dynamic Studio Services");
    for (const s of dbServices) {
      const priceStr = s.startingPrice ? ` — From ${s.currency} ${s.startingPrice}` : "";
      const estStr = s.deliveryEstimate ? ` (Est: ${s.deliveryEstimate})` : "";
      lines.push(`- ${s.name}${priceStr}${estStr}: ${s.description || s.servicePillar}`);
    }
  }

  if (regionalPricing) {
    const pkgLines: string[] = [];
    for (const pkg of PACKAGE_DEFINITIONS) {
      if (pkg.alwaysCustomQuote) {
        pkgLines.push(`- ${pkg.name}: Custom quotation (${pkg.tagline})`);
        continue;
      }
      const prices = MARKET_LIST.map((m) => {
        const formatted = formatRegionalPrice(regionalPricing.packages[pkg.key]?.[m.code], m.code);
        return formatted ? `${m.code}: ${formatted}` : null;
      }).filter(Boolean);
      pkgLines.push(
        `- ${pkg.name}: ${prices.length > 0 ? prices.join(" | ") : "Request a quote"} (${pkg.includedRevisions})`
      );
    }
    if (pkgLines.length > 0) {
      lines.push("", "## Current Regional Packages & Pricing", ...pkgLines);
    }
  }

  if (dbFaqs.length > 0) {
    lines.push("", "## Published FAQs");
    for (const f of dbFaqs.slice(0, 12)) {
      lines.push(`- Q: ${f.question} A: ${f.answer}`);
    }
  }

  if (categories.length > 0) {
    lines.push("", "## Published Portfolio Categories");
    for (const c of categories) {
      lines.push(`- [${c.name}](${siteUrl}/categories/${c.slug}): ${c.projectCount} published projects`);
    }
  }

  if (projects.length > 0) {
    lines.push("", "## Published Portfolio Projects");
    for (const p of projects.slice(0, 25)) {
      const label = p.classification === "client_work" ? "Client Case Study" : "Design Concept";
      lines.push(`- [${p.title} (${label})](${siteUrl}/projects/${p.slug}): ${p.shortDescription || p.projectType}`);
    }
  }

  lines.push(
    "",
    "## Policies",
    `- [Terms of Service](${siteUrl}/terms)`,
    `- [Refund & Cancellation Policy](${siteUrl}/refund-policy)`,
    `- [Privacy Policy](${siteUrl}/privacy-policy)`,
    `- [Data Deletion & Privacy Requests](${siteUrl}/data-deletion)`,
    ""
  );

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
