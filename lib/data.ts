// ---------------------------------------------------------------------------
// Studio identity, navigation, verified onboarding workflow, default FAQs,
// and service/industry taxonomy.
//
// IMPORTANT: Portfolio projects are NEVER hardcoded here. All portfolio
// projects, case studies, design concepts, and counts are managed dynamically
// in the admin dashboard (/admin/projects) and fetched from Neon Postgres.
// ---------------------------------------------------------------------------

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.janidudev.com"
).replace(/\/+$/, "");
export const CURRENT_POLICY_VERSION = "2026-12-19-draft-v1";
export const CURRENT_POLICY_DATE_LABEL = "Draft prepared December 19, 2026 (pending owner & legal review)";

export const profile = {
  name: "Janidu Dhakshitha Yapa",
  publicName: "JaniduDev Studio",
  firstName: "Janidu",
  title: "Independent Freelance Web Developer & Studio",
  location: "Kandy, Sri Lanka",
  clientMarkets:
    "Independent solo freelance web developer based in Kandy, Sri Lanka, working with businesses in Sri Lanka, Australia, the United States, the United Kingdom, and worldwide.",
  email: "hello@janidudev.com",
  whatsapp: "+94 72 625 4163",
  whatsappHref: "https://wa.me/94726254163",
  socials: {
    linkedin: "https://www.linkedin.com/in/janidu-yapa-40217a332/",
  },
  responseTime: "Usually replies within 1 business day",
  aboutParagraph:
    "I'm Janidu, an independent solo freelance web developer operating JaniduDev Studio from Kandy, Sri Lanka. I build custom websites, business software solutions, and digital creative assets for clients in Sri Lanka, Australia, the United States, the United Kingdom, and worldwide. Because you work directly with me from discovery to launch, your layout, workflows, and mobile speed are handled by one person without agency handoffs.",
  experienceLine:
    "BEng (Hons) Software Engineering graduate from London Metropolitan University with commercial experience building custom business websites, online booking flows, client intake portals, and operational dashboards.",
  education: {
    degree: "BEng (Hons) Software Engineering",
    institution: "London Metropolitan University",
  },
  languages: ["English", "Sinhala"],
  coreTechnologies: [
    "Next.js",
    "React",
    "TypeScript",
    "Node.js",
    "PostgreSQL",
    "Tailwind CSS",
    "REST APIs",
    "Cloud Deployment (Vercel & Neon)",
  ],
  serviceAreas: [
    "Kandy",
    "Central Province",
    "Sri Lanka",
    "Australia",
    "United States",
    "United Kingdom",
  ],
};

export interface NavLinkItem {
  href: string;
  label: string;
  requiresPublishedReviews?: boolean;
}

export const navLinks: NavLinkItem[] = [
  { href: "/#work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/pricing", label: "Pricing" },
  { href: "/insights", label: "Insights" },
  { href: "/reviews", label: "Reviews", requiresPublishedReviews: true },
  { href: "/about", label: "About" },
];

export const heroContent = {
  headline: "Freelance Web Development & Custom Software in Kandy",
  subheadline:
    "JaniduDev Studio is an independent web and software development studio founded by Janidu Dhakshitha Yapa in Kandy, Sri Lanka, building custom websites, web applications, booking systems, and business management solutions for Sri Lankan and international businesses.",
  primaryAction: {
    label: "View portfolio",
    href: "#work",
  },
  secondaryAction: {
    label: "Start a project",
    href: "#contact",
  },
};

// --- 10-Step Customer Onboarding & Project Workflow -------------------------
export const onboardingSteps: Array<{ number: string; title: string; body: string }> = [
  {
    number: "01",
    title: "Free discovery",
    body: "Share your goals and business details via WhatsApp or the enquiry form. I review your requirements and share relevant existing portfolio examples or clearly labeled design concepts (no personalized free demos or custom speculative builds).",
  },
  {
    number: "02",
    title: "Written proposal & quotation",
    body: "You receive a clear written proposal defining scope, pages or modules, milestones, estimated timeline, package tier, included revision rounds, total price, currency, separate recurring costs, and client dependencies.",
  },
  {
    number: "03",
    title: "Service agreement",
    body: "You explicitly accept the written proposal, service agreement, and applicable policies in writing before any custom work begins.",
  },
  {
    number: "04",
    title: "Advance invoice (50%)",
    body: "I issue an invoice requesting the 50% advance development fee to confirm your slot in the schedule.",
  },
  {
    number: "05",
    title: "Payment receipt & onboarding",
    body: "Once your advance payment is verified, I issue a payment receipt and collect your branding, business copy, photography, requirements, and any agreed account access.",
  },
  {
    number: "06",
    title: "Custom design & development",
    body: "Custom design and development begin only after written agreement and confirmed 50% advance payment. You receive a private preview link to inspect progress on desktop and mobile.",
  },
  {
    number: "07",
    title: "Review & consolidated revisions",
    body: "You have 7 calendar days to share consolidated feedback within the agreed scope (1 round for Single Page, 2 for Business Website, 3 for Premium Website, or as agreed for Custom systems). Developer-caused defects never count against revision rounds. Explicit written approval is required before launch.",
  },
  {
    number: "08",
    title: "Final invoice (50%)",
    body: "Upon written approval of the finished site, I issue the final 50% invoice (due within 7 calendar days unless otherwise agreed) and provide a receipt once payment is verified.",
  },
  {
    number: "09",
    title: "Launch & handover",
    body: "Your website goes live after full payment is confirmed, accompanied by agreed access, handover guidance, and documentation.",
  },
  {
    number: "10",
    title: "30-day warranty & optional care",
    body: "Every launch includes 30 calendar days of free bug fixes for studio-caused defects in the agreed scope plus small reasonable text adjustments. Ongoing hosting and maintenance are optional, separately quoted services.",
  },
];

export const paymentConfig = {
  headline: "50% advance to start · 50% before public launch",
  details:
    "Invoices are issued before payment and receipts are issued once payment is verified. Local bank transfer is available in Sri Lanka; international payment options are confirmed in writing in your proposal before you commit.",
};

// --- Default Verified Studio FAQs (used unless overridden in /admin/content) -
export const defaultFaqs: Array<{ id: string; question: string; answer: string; category: string }> = [
  {
    id: "faq-scope",
    category: "process",
    question: "How is project scope defined and what happens if I need extra features later?",
    answer:
      "Every project starts with a written proposal listing the exact pages, features, milestones, and deliverables. Only agreed items are included in the quoted price. Out-of-scope additions, extra pages, or major redesigns are quoted separately and require your written approval before any extra work starts.",
  },
  {
    id: "faq-timelines",
    category: "process",
    question: "Are project timelines guaranteed?",
    answer:
      "Timelines are realistic estimates based on timely delivery of your branding, content, access, feedback, and milestone payments. If required client feedback, content, or access is missing for 14 calendar days, the project is paused with notice and rescheduled based on availability upon resumption.",
  },
  {
    id: "faq-payments",
    category: "pricing",
    question: "How do payments, invoices, and receipts work?",
    answer:
      "Standard projects follow a 50/50 split: 50% advance after signing the written agreement before custom development begins, and the remaining 50% due within 7 calendar days of the final invoice prior to public launch and handover. Invoices request payment; receipts confirm verified payment. There are no late-payment penalties; work or launch is simply paused until agreed payments clear.",
  },
  {
    id: "faq-revisions",
    category: "process",
    question: "How many revision rounds are included?",
    answer:
      "Single Page includes 1 revision round, Business Website includes 2 revision rounds, Premium Website includes 3 revision rounds, and Custom / Full Systems define revision rounds in the written agreement. Each round is one consolidated list of reasonable in-scope refinements, with 7 calendar days to provide feedback. Bugs or missing agreed features never count against your revision limit.",
  },
  {
    id: "faq-warranty",
    category: "ownership",
    question: "What support is included after launch?",
    answer:
      "Every launched project includes a 30-calendar-day after-launch warranty covering free fixes for studio-caused defects within the agreed scope, plus small reasonable text or typo adjustments. Substantial new features, redesigns, or new integrations are quoted separately. This commercial warranty never restricts any mandatory statutory rights.",
  },
  {
    id: "faq-hosting",
    category: "ownership",
    question: "Are domain, hosting, and ongoing maintenance included in the website price?",
    answer:
      "No. Domain registration, hosting, business email, paid third-party APIs, and ongoing maintenance are separate costs disclosed clearly before you commit. Where feasible, your domain stays registered in your own control. Optional hosting/maintenance plans follow advance renewal reminders, a 14-day grace period where feasible, and notice with backup/export opportunity before any data removal.",
  },
  {
    id: "faq-source-code",
    category: "ownership",
    question: "Is full source-code repository handover included?",
    answer:
      "Your business content, domain registration, and customer data always belong to you, and once paid in full you receive the agreed rights to use your completed website. Full source-code repository handover is not included in standard packages; if repository handover is required, it must be expressly agreed in your written proposal before the project starts.",
  },
  {
    id: "faq-overseas",
    category: "pricing",
    question: "Do you work with overseas clients outside Sri Lanka?",
    answer:
      "Yes. JaniduDev Studio serves small businesses in Sri Lanka, Australia, the United States, the United Kingdom, and internationally. Regional package display prices are informational only; your written quotation confirms the agreed currency, scope, total price, and verified payment method before you pay anything.",
  },
  {
    id: "faq-refunds",
    category: "pricing",
    question: "How are cancellations and refunds calculated?",
    answer:
      "If you cancel before completion, any refund of development fees is calculated transparently from verified payments received minus the evidenced value of completed agreed milestones: refund = max(0, paidDevelopmentFee - earnedDevelopmentFee). There is no blanket 80% no-refund threshold on prepaid unfinished work, and you are never billed extra development fees if completed work exceeds what you already paid. See the full Refund & Cancellation Policy for worked examples.",
  },
];

// --- Service Taxonomy & Industry Catalog ------------------------------------
export interface ServicePillarDef {
  slug: string;
  key: "website_development" | "business_software" | "creative_services";
  label: string;
  title: string;
  tagline: string;
  pricingNote: string;
  description: string;
  capabilities: string[];
  industries: Array<{ slug: string; name: string; summary: string }>;
  scopeDisclaimer: string;
}

export const SERVICE_PILLARS: ServicePillarDef[] = [
  {
    slug: "website-development",
    key: "website_development",
    label: "Core Service · 01",
    title: "Website Development",
    tagline: "Fast, mobile-first websites structured around how your customers browse services and send enquiries.",
    pricingNote: "Available across Single Page, Business Website, and Premium Website scopes.",
    description:
      "Custom-built websites for local and international businesses, designed around clear service menus, visual trust, mobile performance, foundational SEO, and frictionless WhatsApp or enquiry form conversion.",
    capabilities: [
      "Mobile-first responsive layout tailored to your brand and audience",
      "Structured service menus, galleries, hours, maps, and contact flows",
      "Direct WhatsApp and validated enquiry form lead capture",
      "Private staging preview, structured revisions, and 30-day post-launch warranty",
    ],
    industries: [
      {
        slug: "salon-spa-beauty",
        name: "Salon, Spa & Beauty",
        summary: "Clear treatment menus, specialist highlights, gallery presentation, and enquiry or booking pathways.",
      },
      {
        slug: "bridal-makeup",
        name: "Bridal & Makeup",
        summary: "Editorial lookbooks, bridal package showcases, availability enquiries, and direct WhatsApp consultation.",
      },
      {
        slug: "tourism-tour-guides",
        name: "Tourism & Tour Guides",
        summary: "Itinerary pages, route highlights, vehicle or tour info, and international traveler enquiry flows.",
      },
      {
        slug: "restaurants-catering",
        name: "Restaurants & Catering",
        summary: "Mobile-friendly menus, catering package outlines, opening hours, directions, and event enquiry forms.",
      },
      {
        slug: "professional-services",
        name: "Professional Services",
        summary: "Practice areas, team credentials, clear fee expectations, and confidential consultation intake forms.",
      },
      {
        slug: "e-commerce",
        name: "E-Commerce",
        summary: "Product catalogs, category browsing, and scope-defined online store or order enquiry workflows.",
      },
    ],
    scopeDisclaimer:
      "Online booking dashboards, CRM modules, payment gateways, and e-commerce checkouts are scope-dependent and included only when explicitly specified in your written proposal.",
  },
  {
    slug: "business-software",
    key: "business_software",
    label: "Core Service · 02",
    title: "Business Software Solutions",
    tagline: "Tailored internal tools, booking systems, CRM, and operational dashboards built around your exact workflow.",
    pricingNote: "Scoped and quoted individually under Custom / Full System.",
    description:
      "When spreadsheets and manual messaging slow your business down, I design and build focused cloud software for appointments, customer records, POS/billing, inventory, and role-based team management.",
    capabilities: [
      "Custom online booking, scheduling, and client intake systems",
      "CRM & customer enquiry tracking with lead-to-client workflows",
      "POS, digital invoicing, and inventory tracking modules (scoped per workflow)",
      "Secure role-based dashboards with audit trails and exportable data",
    ],
    industries: [
      {
        slug: "salon-spa-beauty",
        name: "Salon & Spa Operations",
        summary: "Appointments, stylist schedules, service billing, client history, and inventory tracking.",
      },
      {
        slug: "restaurants-catering",
        name: "Hospitality & Catering Ops",
        summary: "Event quotes, booking calendars, order checklists, and customer management.",
      },
      {
        slug: "professional-services",
        name: "Service Firms & Agencies",
        summary: "Client portals, matter/project milestones, document checklists, and structured intake.",
      },
    ],
    scopeDisclaimer:
      "Complex modules such as POS, multi-branch inventory, payroll, automated WhatsApp/SMS notifications, or third-party integrations are strictly scope-dependent and itemized in a written technical proposal before development starts.",
  },
  {
    slug: "creative-services",
    key: "creative_services",
    label: "Core Service · 03",
    title: "Creative Services",
    tagline: "Motion graphics, promotional reels, video ads, posters, and social media visuals for businesses.",
    pricingNote: "Custom quotation only (no fixed package pricing).",
    description:
      "Visual assets designed to support your brand launch, seasonal campaigns, and social media presence, delivered with consistent typography and art direction alongside your website.",
    capabilities: [
      "Short-form promotional reels and product/service video ads",
      "Clean motion graphics for announcements, intros, and digital screens",
      "Print-ready and digital posters, menus, and promotional flyers",
      "Cohesive social media post and story design templates",
    ],
    industries: [
      {
        slug: "salon-spa-beauty",
        name: "Beauty & Wellness Brands",
        summary: "Seasonal promo reels, service price posters, and social visual kits.",
      },
      {
        slug: "bridal-makeup",
        name: "Bridal Studios & Artists",
        summary: "Portfolio highlight reels, booking-open announcements, and editorial graphics.",
      },
      {
        slug: "restaurants-catering",
        name: "Restaurants & Cafés",
        summary: "Menu launch reels, offer posters, and social ad visuals.",
      },
      {
        slug: "tourism-tour-guides",
        name: "Tourism & Experiences",
        summary: "Destination highlight reels, tour package cards, and promotional ads.",
      },
    ],
    scopeDisclaimer:
      "All Creative Services are quoted per brief based on deliverables, runtime, asset supply, and revision rounds. There are no fixed public package prices for creative production.",
  },
];

export interface IndustryPageDef {
  slug: string;
  name: string;
  servicePillar: "website_development" | "business_software" | "creative_services";
  headline: string;
  description: string;
  categorySlugsToMatch: string[];
  keyFeatures: string[];
  scopeNote: string;
}

export const INDUSTRY_PAGES: IndustryPageDef[] = [
  {
    slug: "salon-spa-beauty",
    name: "Salon, Spa & Beauty",
    servicePillar: "website_development",
    headline: "Websites & Booking Flows for Salons, Spas, and Beauty Studios",
    description:
      "Present your treatments, durations, gallery, and studio atmosphere clearly on mobile so clients can inspect services and request an appointment without friction.",
    categorySlugsToMatch: ["salons", "salon-spa-beauty", "beauty"],
    keyFeatures: [
      "Categorized mobile-friendly treatment menus and service notes",
      "Studio photography galleries, opening hours, and Google Maps directions",
      "Direct WhatsApp enquiry or scoped online appointment request flow",
      "Optional dashboard to update prices, offers, and gallery photos (Premium / Custom scope)",
    ],
    scopeNote:
      "Online booking calendars, staff scheduling, and POS/inventory systems are scope-dependent and itemized clearly in your written proposal.",
  },
  {
    slug: "bridal-makeup",
    name: "Bridal & Makeup",
    servicePillar: "website_development",
    headline: "Portfolio & Enquiry Websites for Bridal & Makeup Artists",
    description:
      "Showcase bridal looks, dressing packages, and seasonal availability in a calm, editorial layout that turns Instagram visitors into serious date enquiries.",
    categorySlugsToMatch: ["bridal-makeup", "bridal", "salons"],
    keyFeatures: [
      "High-clarity lookbook and before/after or editorial gallery layouts",
      "Structured bridal package summaries and booking-date enquiry forms",
      "Direct WhatsApp consultation links and FAQ clarity for brides",
      "Fast mobile loading even with rich photography",
    ],
    scopeNote:
      "Automated calendar availability locks or client contract portals are optional custom features quoted separately.",
  },
  {
    slug: "tourism-tour-guides",
    name: "Tourism & Tour Guides",
    servicePillar: "website_development",
    headline: "Websites for Tour Guides, Tuk-Tuk Tours, and Travel Operators",
    description:
      "Help international and local travelers browse itineraries, understand what is included, and send structured trip enquiries directly via WhatsApp or email.",
    categorySlugsToMatch: ["tourism-tour-guides", "tourism", "travel"],
    keyFeatures: [
      "Clear day-tour and multi-day itinerary cards with highlights",
      "Transparent inclusions, pickup areas, and traveler FAQs",
      "One-tap WhatsApp and email trip enquiry forms for overseas guests",
      "Fast performance for travelers browsing on mobile roaming connections",
    ],
    scopeNote:
      "Live third-party booking engine integrations or multi-currency payment gateways require separate technical scoping.",
  },
  {
    slug: "restaurants-catering",
    name: "Restaurants & Catering",
    servicePillar: "website_development",
    headline: "Websites for Restaurants, Cafés, and Catering Services",
    description:
      "Replace hard-to-read PDF menus with a crisp mobile menu, location and hours upfront, and structured catering or table enquiry forms.",
    categorySlugsToMatch: ["restaurants-catering", "restaurants", "catering", "food"],
    keyFeatures: [
      "Scannable mobile menus organized by course, dietary notes, and specials",
      "Prominent opening hours, location map, click-to-call, and WhatsApp links",
      "Dedicated catering & private event quotation request form",
      "Optional self-managed menu updates in Premium or Custom scopes",
    ],
    scopeNote:
      "Online food ordering, kitchen POS, or delivery tracking are custom business software modules quoted separately.",
  },
  {
    slug: "professional-services",
    name: "Professional Services",
    servicePillar: "website_development",
    headline: "Credible Websites for Law Firms, Consultants, and Service Practices",
    description:
      "Communicate your practice areas, credentials, and engagement process clearly while routing new enquiries with structured intake forms.",
    categorySlugsToMatch: ["professional-services", "legal", "consulting"],
    keyFeatures: [
      "Plain-English service and practice area overviews",
      "Principal or specialist profiles and qualification highlights",
      "Structured matter or project enquiry forms with clear privacy disclosures",
      "Accessible, authoritative typography with zero visual clutter",
    ],
    scopeNote:
      "Client document portals or case-management dashboards are scoped individually under Business Software Solutions.",
  },
  {
    slug: "e-commerce",
    name: "E-Commerce",
    servicePillar: "website_development",
    headline: "Product Catalogs & E-Commerce Websites for Growing Brands",
    description:
      "Showcase products cleanly on mobile with clear categories, specifications, and structured ordering or scoped online store workflows.",
    categorySlugsToMatch: ["e-commerce", "ecommerce", "retail"],
    keyFeatures: [
      "Organized product catalog with category filtering and crisp imagery",
      "Clear sizing, delivery, and return-policy presentation",
      "WhatsApp order enquiry or scoped shopping cart & inventory setup",
      "Foundational SEO metadata for product and category pages",
    ],
    scopeNote:
      "Online payment gateway integration, shipping rate calculators, and stock sync depend on provider eligibility and are scoped explicitly in your written proposal.",
  },
];

export function getServicePillarBySlug(slug: string): ServicePillarDef | null {
  return SERVICE_PILLARS.find((s) => s.slug === slug) ?? null;
}

export function getIndustryPageBySlug(slug: string): IndustryPageDef | null {
  return INDUSTRY_PAGES.find((i) => i.slug === slug) ?? null;
}
