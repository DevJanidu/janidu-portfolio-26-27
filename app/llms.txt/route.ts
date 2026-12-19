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
  formatPrice,
  getPriceRegion,
  resolveRegionPackages,
  resolveServiceRegionalOffer,
} from "@/lib/pricing/regions";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const priceRegion = await getPriceRegion(url.searchParams.get("region"));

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
    `- [Website Packages & Pricing](${siteUrl}/pricing): Clear one-time development packages & custom software scoping`,
    `- [Insights & Practical Guides](${siteUrl}/insights): Original guides on website costs, hiring, and architecture`,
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
      const offer = resolveServiceRegionalOffer(s, regionalPricing, priceRegion);
      const priceStr = offer.priceDisplay ? ` — ${offer.priceDisplay}` : "";
      const estStr = s.deliveryEstimate ? ` (${s.deliveryEstimate})` : "";
      lines.push(`- ${s.name}${priceStr}${estStr}: ${s.description || s.servicePillar}`);
    }
  }

  if (regionalPricing) {
    const resolved = resolveRegionPackages(regionalPricing, priceRegion);
    lines.push("", "## Website Packages & Pricing");
    for (const pkg of resolved) {
      const p = pkg.priceDisplay || formatPrice(priceRegion, pkg.priceAmount) || "Custom quote";
      lines.push(`- ${pkg.name}: ${p} (${pkg.includedRevisions})`);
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
    lines.push("", "## Published Portfolio Work");
    for (const p of projects) {
      const kind = p.classification === "client_work" ? "Completed Client Work" : p.classification === "demo" ? "Interactive Demo" : "Concept";
      lines.push(`- [${p.title}](${siteUrl}/projects/${p.slug}) [${kind}]: ${p.shortDescription || p.projectType}`);
    }
  }

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "private, no-store, max-age=0",
    },
  });
}