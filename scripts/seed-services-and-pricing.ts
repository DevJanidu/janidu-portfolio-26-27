import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { eq } from "drizzle-orm";
import { getDb, schema } from "../lib/db";
import { invalidateCacheTags } from "../lib/cache/redis";
import {
  sanitizeRegionalPricingConfig,
  type RegionalPricingConfig,
} from "../lib/regional-pricing";

const SEEDED_REGIONAL_PRICING: RegionalPricingConfig = sanitizeRegionalPricingConfig({
  packages: {
    single_page: { LK: 24900, AU: 499, US: 399, GB: null },
    business_website: { LK: 49900, AU: 1099, US: 899, GB: null },
    premium_website: { LK: 59900, AU: 1999, US: 1599, GB: null },
    custom_system: { LK: null, AU: null, US: null, GB: null },
  },
  startingFromMarkets: {
    single_page: [],
    business_website: ["AU", "US"],
    premium_website: ["AU", "US"],
    custom_system: [],
  },
  packageDiscounts: {
    premium_website: {
      LK: {
        enabled: true,
        originalPrice: 79900,
        discountPercent: 25,
        label: "25% OFF",
      },
      AU: {
        enabled: true,
        originalPrice: 2859,
        discountPercent: 30,
        label: "30% OFF",
      },
    },
  },
  packageOverrides: {
    single_page: {
      code: "01 / PRESENCE",
      name: "Single Page Website",
      tagline:
        "One mobile-friendly page for a clear introduction to your business. Customers contact you directly by WhatsApp, phone or email.",
      bestFor: "A clear introduction and direct contact",
      includedRevisions: "1 revision round",
      estimatedTimeline: "One-time fee · 1 page",
      features: [
        "WhatsApp chat button: Opens WhatsApp with a ready-made message.",
        "Click-to-call & email: One tap to call or email you from a phone.",
        "Google Maps & directions: Your location with a \"Get directions\" button.",
        "Service & price list: A clear menu of your services with prices.",
        "Show your work: Photos, reviews, FAQs and social media links.",
        "Search & launch: Basic SEO, HTTPS and one revision round.",
      ],
      exclusions: [
        "Not included: website enquiry form, enquiry storage or admin dashboard.",
      ],
    },
    business_website: {
      code: "02 / ENQUIRIES",
      name: "Business Website",
      tagline:
        "Let customers send their details through the website. View new, in-progress and closed requests in your private dashboard.",
      bestFor: "Collecting customer requests online",
      includedRevisions: "2 revision rounds",
      estimatedTimeline: "Up to 20 pages",
      features: [
        "Up to 20 pages: Five main pages plus up to 15 service or offering pages.",
        "Enquiry form: Collect contact details and service-specific information.",
        "Private enquiry dashboard: View new, in-progress and closed requests.",
        "Search and speed: Page titles, descriptions, sitemap and image optimisation.",
        "Launch scope: Two revision rounds and a reusable service-page layout.",
      ],
      exclusions: [
        "Not included: content editing, enquiry emails, booking calendar or customer management.",
      ],
    },
    premium_website: {
      code: "03 / CONTENT CONTROL",
      name: "Premium Website",
      badge: "BEST VALUE",
      tagline:
        "Manage content and enquiries in one dashboard, and update services, prices and FAQs yourself.",
      bestFor: "Updating services and prices yourself",
      includedRevisions: "3 revision rounds",
      estimatedTimeline: "Up to 48 pages",
      features: [
        "Up to 48 pages: Eight main pages plus up to 40 service or offering pages.",
        "Enquiry emails: Confirm receipt to the customer and notify the owner.",
        "Content and discovery: Service filters where relevant, articles and content editing.",
        "Analytics & revisions: See how visitors find you, plus three revision rounds.",
        "SEO + AEO + GEO: Google Search, Google AI answers, and ChatGPT & Gemini discovery.",
      ],
      exclusions: [
        "Not included: booking calendar, separate customer records, finance tools or online payments.",
      ],
    },
    custom_system: {
      code: "04 / BUSINESS OPERATIONS",
      name: "Website + Management System",
      tagline:
        "A custom website and private workspace. Features, fee and schedule are agreed before we start.",
      bestFor: "Bookings, customers and payments in one place",
      includedRevisions: "Agreed in quote",
      estimatedTimeline: "Scope agreed first",
      alwaysCustomQuote: true,
      features: [
        "Bookings and calendar: Confirm and reschedule bookings, track availability and assign staff.",
        "Customers and quotes: Manage customer records, quotations and follow-ups.",
        "Payments and reports: Track deposits, balances, income and expenses.",
        "Full website controls: Manage website content and photos with agreed staff access.",
      ],
      exclusions: [
        "By agreement: online payments, automated reminders, integrations and reporting.",
      ],
    },
  },
  comparisonRows: [
    {
      label: "WhatsApp chat button",
      values: { single_page: "Yes", business_website: "Yes", premium_website: "Yes", custom_system: "Yes" },
    },
    {
      label: "Click-to-call & email",
      values: { single_page: "Yes", business_website: "Yes", premium_website: "Yes", custom_system: "Yes" },
    },
    {
      label: "Google Maps & directions",
      values: { single_page: "Yes", business_website: "Yes", premium_website: "Yes", custom_system: "Yes" },
    },
    {
      label: "Service & price list",
      values: { single_page: "Yes", business_website: "Yes", premium_website: "Yes", custom_system: "Yes" },
    },
    {
      label: "Website enquiry form",
      values: { single_page: "No", business_website: "Yes", premium_website: "Yes", custom_system: "Yes" },
    },
    {
      label: "Private enquiry dashboard",
      values: { single_page: "No", business_website: "Yes", premium_website: "Yes", custom_system: "Yes" },
    },
    {
      label: "Enquiry emails: client + owner",
      values: { single_page: "No", business_website: "No", premium_website: "Yes", custom_system: "By scope" },
    },
    {
      label: "Edit website content yourself",
      values: { single_page: "No", business_website: "No", premium_website: "Yes", custom_system: "Yes" },
    },
    {
      label: "Customer records & calendar",
      values: { single_page: "No", business_website: "No", premium_website: "No", custom_system: "By scope" },
    },
    {
      label: "Main website pages",
      values: { single_page: "1", business_website: "5", premium_website: "8", custom_system: "Custom" },
    },
    {
      label: "Extra service / offering pages",
      values: { single_page: "No", business_website: "Up to 15", premium_website: "Up to 40", custom_system: "By scope" },
    },
    {
      label: "SEO: Google Search setup",
      values: { single_page: "Basic", business_website: "Standard", premium_website: "Advanced", custom_system: "Advanced" },
    },
    {
      label: "AEO + GEO: ChatGPT & Gemini",
      values: { single_page: "No", business_website: "No", premium_website: "Yes", custom_system: "By scope" },
    },
    {
      label: "Analytics setup",
      values: { single_page: "No", business_website: "No", premium_website: "Yes", custom_system: "By scope" },
    },
    {
      label: "Design revision rounds",
      values: { single_page: "1", business_website: "2", premium_website: "3", custom_system: "Agreed" },
    },
  ],
  hostingNote:
    "Domain registration, hosting and third-party fees are separate, and confirmed before you commit. Maintenance, new features, extra languages and payment integrations are quoted separately.",
  maintenanceNote:
    "50% deposit to start after written quote approval; 50% balance before launch.",
  updatedAt: new Date().toISOString(),
});

const SEEDED_SERVICES = [
  {
    id: "svc_single_page",
    servicePillar: "website_development",
    name: "Single Page Website",
    description:
      "One mobile-friendly page for a clear introduction to your business. Customers contact you directly by WhatsApp, phone or email.",
    featuresJson: [
      "WhatsApp chat button with a ready-made message",
      "Click-to-call & email direct contact links",
      "Google Maps & directions button",
      "Clear service & price list menu",
      "Photos, reviews, FAQs and social media links",
      "Basic SEO, HTTPS and 1 design revision round",
    ],
    startingPrice: "24900.00",
    currency: "LKR",
    deliveryEstimate: "1 revision round",
    ctaLabel: "View Single Page package",
    ctaHref: "/pricing",
    displayOrder: 1,
    isVisible: true,
  },
  {
    id: "svc_business_website",
    servicePillar: "website_development",
    name: "Business Website",
    description:
      "Up to 20 pages (5 main + up to 15 service/offering pages) with a structured enquiry form and private enquiry dashboard.",
    featuresJson: [
      "Up to 20 pages (5 main + up to 15 service/offering pages)",
      "Website enquiry form with service-specific details",
      "Private enquiry dashboard (new, in-progress, closed)",
      "Standard SEO: page titles, descriptions, sitemap and image optimisation",
      "2 design revision rounds and reusable service-page layout",
    ],
    startingPrice: "49900.00",
    currency: "LKR",
    deliveryEstimate: "2 revision rounds",
    ctaLabel: "View Business package",
    ctaHref: "/pricing",
    displayOrder: 2,
    isVisible: true,
  },
  {
    id: "svc_premium_website",
    servicePillar: "website_development",
    name: "Premium Website",
    description:
      "Up to 48 pages with self-managed content editing, enquiry emails, visitor analytics, and SEO + AEO + GEO visibility across Google and AI search.",
    featuresJson: [
      "Up to 48 pages (8 main + up to 40 service/offering pages)",
      "Customer receipt & owner notification enquiry emails",
      "Edit website services, prices, FAQs and articles yourself",
      "SEO (Google Search) + AEO (Google AI) + GEO (ChatGPT & Gemini)",
      "Analytics setup and 3 design revision rounds",
    ],
    startingPrice: "59900.00",
    currency: "LKR",
    deliveryEstimate: "3 revision rounds",
    ctaLabel: "View Premium package",
    ctaHref: "/pricing",
    displayOrder: 3,
    isVisible: true,
  },
  {
    id: "svc_management_system",
    servicePillar: "business_software",
    name: "Website + Management System",
    description:
      "A custom website and private workspace for bookings, calendars, customer records, quotations, payments, and agreed staff controls.",
    featuresJson: [
      "Bookings and calendar: confirm/reschedule, availability & staff assignment",
      "Customers and quotes: manage customer records, quotations and follow-ups",
      "Payments and reports: track deposits, balances, income and expenses",
      "Full website controls with agreed staff access, backups and support",
    ],
    startingPrice: null,
    currency: "USD",
    deliveryEstimate: "Custom quote · Scope agreed first",
    ctaLabel: "Request Custom System quote",
    ctaHref: "/#contact",
    displayOrder: 4,
    isVisible: true,
  },
] as const;

async function main() {
  const db = getDb();

  // 1. Seed / update regionalPricingJson in site_settings without overwriting owner's contact/toggle fields
  const existingSettings = await db
    .select({ id: schema.siteSettings.id })
    .from(schema.siteSettings)
    .where(eq(schema.siteSettings.id, "default"))
    .limit(1);

  if (existingSettings[0]) {
    await db
      .update(schema.siteSettings)
      .set({
        regionalPricingJson: SEEDED_REGIONAL_PRICING,
        updatedAt: new Date(),
      })
      .where(eq(schema.siteSettings.id, "default"));
  } else {
    await db.insert(schema.siteSettings).values({
      id: "default",
      regionalPricingJson: SEEDED_REGIONAL_PRICING,
    });
  }
  console.log("[seed-services-and-pricing] Seeded regionalPricingJson in site_settings.");

  // 2. Seed / upsert the 4 core services in Postgres services table
  for (const svc of SEEDED_SERVICES) {
    await db
      .insert(schema.services)
      .values({
        id: svc.id,
        servicePillar: svc.servicePillar,
        name: svc.name,
        description: svc.description,
        featuresJson: [...svc.featuresJson],
        startingPrice: svc.startingPrice,
        currency: svc.currency,
        deliveryEstimate: svc.deliveryEstimate,
        ctaLabel: svc.ctaLabel,
        ctaHref: svc.ctaHref,
        displayOrder: svc.displayOrder,
        isVisible: svc.isVisible,
        deletedAt: null,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: schema.services.id,
        set: {
          servicePillar: svc.servicePillar,
          name: svc.name,
          description: svc.description,
          featuresJson: [...svc.featuresJson],
          startingPrice: svc.startingPrice,
          currency: svc.currency,
          deliveryEstimate: svc.deliveryEstimate,
          ctaLabel: svc.ctaLabel,
          ctaHref: svc.ctaHref,
          displayOrder: svc.displayOrder,
          isVisible: svc.isVisible,
          deletedAt: null,
          updatedAt: new Date(),
        },
      });
  }
  console.log("[seed-services-and-pricing] Seeded 4 services in Postgres services table.");

  await invalidateCacheTags(["services", "settings", "overview"]).catch(() => {});
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("[seed-services-and-pricing FAILED]", err);
    process.exit(1);
  });