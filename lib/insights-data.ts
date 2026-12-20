export interface InsightTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface InsightSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: InsightTable;
}

export interface InsightArticle {
  slug: string;
  title: string;
  description: string;
  category: string;
  searchIntent: string;
  directAnswer: string;
  publishedAt: string; // YYYY-MM-DD
  updatedAt: string; // YYYY-MM-DD
  readingTime: string;
  keywords: string[];
  sections: InsightSection[];
  faqs: Array<{ question: string; answer: string }>;
  relatedLinks: Array<{ label: string; href: string; note: string }>;
}

export const INSIGHTS_ARTICLES: InsightArticle[] = [
  {
    slug: "website-development-cost-sri-lanka",
    title: "How Much Does a Website Cost in Sri Lanka? (Practical Breakdown)",
    description:
      "Realistic website development cost ranges in Sri Lanka across single-page sites, business websites, e-commerce, and custom booking or management software, plus separate domain and hosting costs.",
    category: "Pricing & Scoping",
    searchIntent: "Commercial & pricing research (Sri Lanka)",
    directAnswer:
      "In Sri Lanka, a single-page business website typically starts around LKR 25,000 to 80,000, a multi-page small business website ranges from LKR 60,000 to 250,000+, e-commerce stores generally fall between LKR 180,000 to 500,000+, and custom booking or business management software starts from LKR 300,000+ depending on workflow complexity. Domain registration (.com or .lk), cloud hosting, and ongoing maintenance are separate recurring costs.",
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-20",
    readingTime: "6 min read",
    keywords: [
      "website development cost in Sri Lanka",
      "how much does a website cost in Sri Lanka",
      "website prices Sri Lanka",
      "web design pricing Kandy",
    ],
    sections: [
      {
        id: "typical-cost-ranges",
        heading: "Typical website pricing tiers in Sri Lanka",
        paragraphs: [
          "Quotes vary widely in Sri Lanka because 'a website' can mean anything from a pre-made template configured in a day to custom-engineered software with online booking, inventory, and client accounts. Comparing quotes accurately requires separating the build scope from recurring infrastructure.",
        ],
        table: {
          caption: "Typical Sri Lankan market ranges by website scope (LKR)",
          headers: ["Website Type", "Typical Market Range", "Best Fit", "Key Cost Drivers"],
          rows: [
            [
              "Single-Page / Landing Page",
              "LKR 25,000 to 80,000",
              "Local professionals, new ventures, campaigns",
              "Custom UI vs template, WhatsApp/form integration, copy readiness",
            ],
            [
              "Multi-Page Business Website",
              "LKR 60,000 to 250,000+",
              "Salons, clinics, law firms, tour operators, SMEs",
              "Number of pages, bilingual support, CMS controls, speed/SEO",
            ],
            [
              "E-Commerce Store",
              "LKR 180,000 to 500,000+",
              "Retail brands selling online",
              "PayHere/WebXPay/Stripe checkout, shipping rules, stock sync",
            ],
            [
              "Custom Booking / Business System",
              "LKR 300,000 to 1,000,000+",
              "Appointment businesses, multi-staff ops, portals",
              "Database design, role-based dashboards, POS/CRM workflows",
            ],
          ],
        },
      },
      {
        id: "recurring-costs",
        heading: "Recurring domain, hosting, and email costs (separate from development)",
        paragraphs: [
          "One of the most common surprises for small business owners is discovering in year two that domain renewal and hosting were bundled quietly into an annual lock-in fee. Transparent developers itemize recurring infrastructure separately.",
        ],
        bullets: [
          "Domain name registration: .com domains typically renew around LKR 4,000 to 7,000/year; .lk domains through LK Domain Registry have their own registration schedule.",
          "Hosting: Modern edge platforms (such as Vercel + managed PostgreSQL like Neon) or VPS/shared servers vary by traffic and database needs.",
          "Business email: Google Workspace or Microsoft 365 accounts are billed per mailbox by the provider.",
          "Paid third-party APIs: Automated SMS gateways, WhatsApp Business API messaging fees, or paid translation/AI APIs are billed by usage.",
        ],
      },
      {
        id: "how-janidudev-quotes",
        heading: "How JaniduDev Studio scopes and prices projects",
        paragraphs: [
          "At JaniduDev Studio in Kandy, every project begins with a written proposal listing the exact pages, modules, revision rounds, estimated timeline, and separate recurring costs before any payment is requested. Standard builds follow a 50% advance after signing the written agreement and 50% before public launch, backed by a 30-day post-launch warranty for agreed-scope fixes.",
        ],
      },
    ],
    faqs: [
      {
        question: "Why do some developers quote LKR 15,000 while others quote LKR 150,000+?",
        answer:
          "Lower quotes usually install an off-the-shelf WordPress theme with minimal customization, limited mobile optimization, and no written warranty or SEO structure. Higher quotes reflect custom UI design, clean full-stack engineering, mobile speed optimization, structured enquiry flows, and reliable post-launch support.",
      },
      {
        question: "Are domain and hosting included in JaniduDev Studio packages?",
        answer:
          "No. Domain registration, hosting, business email, and third-party APIs are disclosed and itemized separately so you retain clear ownership and never face hidden renewal markups.",
      },
    ],
    relatedLinks: [
      {
        label: "View Regional Website Packages",
        href: "/pricing",
        note: "Explore Single Page, Business Website, Premium, and Custom System scopes.",
      },
      {
        label: "Web Development in Sri Lanka",
        href: "/web-development-sri-lanka",
        note: "How remote discovery, LKR bank transfers, and custom builds work nationwide.",
      },
    ],
  },
  {
    slug: "how-to-choose-freelance-web-developer-kandy",
    title: "How to Choose a Freelance Web Developer in Kandy or Sri Lanka",
    description:
      "A practical checklist for Sri Lankan business owners hiring a web developer in Kandy: what to verify in portfolios, written proposals, domain ownership, mobile performance, and warranties.",
    category: "Hiring Guide",
    searchIntent: "Buyer evaluation (Kandy & Sri Lanka)",
    directAnswer:
      "When hiring a freelance web developer in Kandy or elsewhere in Sri Lanka, verify five essentials before paying an advance: (1) real working links or live interactive demos you can test on your own phone, (2) a written proposal defining scope, revision rounds, and timelines, (3) domain registration in your own name, (4) mobile page speed and crawlable SEO structure, and (5) clear post-launch warranty and refund terms.",
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-20",
    readingTime: "5 min read",
    keywords: [
      "freelance web developer in Kandy",
      "hire web developer Kandy",
      "best web designer Kandy",
      "website developer checklist Sri Lanka",
    ],
    sections: [
      {
        id: "verify-real-work",
        heading: "1. Test real work on mobile, not just static screenshots",
        paragraphs: [
          "Screenshots can look sharp while hiding slow pages, broken mobile menus, or unoptimized 5 MB images. Always open the developer's portfolio or design concepts on a 4G mobile connection and test navigation, contact forms, and readability.",
          "Also check whether the developer clearly labels real client work versus original design concepts. Honest labeling is a strong signal of professional integrity.",
        ],
      },
      {
        id: "written-scope-and-ownership",
        heading: "2. Insist on written scope, milestone receipts, and domain ownership",
        paragraphs: [
          "Verbal promises over chat often lead to disputes about extra pages, booking features, or late fees. Before paying a deposit, make sure your written proposal covers:",
        ],
        bullets: [
          "Exact list of pages and features included (and what counts as an add-on)",
          "Included revision rounds and feedback timeframe",
          "Payment schedule (e.g., 50% advance, 50% prior to launch) with proper invoices and receipts",
          "Domain registration ownership in your business name and clear post-launch warranty terms",
        ],
      },
      {
        id: "local-kandy-collaboration",
        heading: "3. Direct communication in Kandy without agency middlemen",
        paragraphs: [
          "Working directly with an independent developer based in Kandy means the person designing your layout, configuring your WhatsApp/enquiry workflow, and deploying your site is the same person answering your messages, whether you meet locally in the Kandy area or collaborate online across Central Province.",
        ],
      },
    ],
    faqs: [
      {
        question: "Should I hire a Kandy developer or a Colombo agency?",
        answer:
          "If you need a focused business website, booking flow, or custom operational portal with direct communication and lower overhead, an experienced independent developer in Kandy gives you faster iteration and one-on-one accountability. Large enterprise teams with 10+ simultaneous specialists are better suited to multi-department retainers.",
      },
    ],
    relatedLinks: [
      {
        label: "Web Development in Kandy",
        href: "/web-development-kandy",
        note: "See how JaniduDev Studio works with businesses across Kandy and Central Province.",
      },
      {
        label: "About Janidu Dhakshitha Yapa",
        href: "/about",
        note: "Qualifications, technical stack, and solo studio workflow.",
      },
    ],
  },
  {
    slug: "freelancer-vs-web-development-company-sri-lanka",
    title: "Freelance Developer vs. Web Development Company in Sri Lanka",
    description:
      "An objective comparison between hiring an independent freelance developer and a multi-person web development company in Sri Lanka, covering cost, communication, speed, and software complexity.",
    category: "Comparison",
    searchIntent: "Commercial investigation",
    directAnswer:
      "Choose an independent freelance full-stack developer in Sri Lanka when you want direct communication with the engineer building your site, lower overhead, and fast turnaround for business websites, booking flows, or focused custom web apps. Choose an established software company when a project requires simultaneous multi-discipline teams (native iOS/Android squads, dedicated QA departments, or 24/7 enterprise SLAs).",
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-20",
    readingTime: "5 min read",
    keywords: [
      "freelancer vs web development company in Sri Lanka",
      "hire software developer Sri Lanka",
      "independent web developer Sri Lanka",
    ],
    sections: [
      {
        id: "side-by-side-comparison",
        heading: "Side-by-side comparison for Sri Lankan businesses",
        paragraphs: [
          "Neither option is universally better. The right choice depends on your budget, timeline, and whether you prefer talking directly to the builder or working through account managers.",
        ],
        table: {
          caption: "Independent Freelance Studio vs. Traditional Agency in Sri Lanka",
          headers: ["Factor", "Independent Freelance Studio", "Multi-Person Web Agency"],
          rows: [
            [
              "Communication",
              "Direct with the developer designing and coding your site",
              "Routed through project or account managers",
            ],
            [
              "Cost & Overhead",
              "Lower overhead; budget goes directly into engineering",
              "Higher pricing to cover office, sales, and management layers",
            ],
            [
              "Turnaround Speed",
              "Fast decisions and iteration without internal handoffs",
              "Structured sprint queues across multiple departments",
            ],
            [
              "Best Project Fit",
              "Business websites, booking systems, focused CRM/ERP portals, SaaS MVPs",
              "Large multi-team enterprise programs requiring 5 to 10+ concurrent staff",
            ],
          ],
        },
      },
      {
        id: "mitigating-freelancer-risk",
        heading: "How to eliminate common freelancer risks",
        paragraphs: [
          "Businesses sometimes hesitate to hire a solo freelancer because of informal agreements or disappearing support. Look for an independent studio that operates with formal commercial discipline: a written proposal, milestone invoices and receipts, private staging previews, transparent cancellation/refund terms, and a documented 30-day post-launch warranty.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can a solo developer build custom business software, not just marketing websites?",
        answer:
          "Yes. Experienced full-stack software engineers using Next.js, TypeScript, and PostgreSQL regularly build complete booking systems, client portals, CRM workflows, and inventory/billing dashboards. Complex multi-branch or hardware-heavy integrations should simply be scoped carefully in writing first.",
      },
    ],
    relatedLinks: [
      {
        label: "Business Software Solutions",
        href: "/services/business-software",
        note: "Explore booking, CRM, and operational dashboard capabilities.",
      },
      {
        label: "Start a Project Enquiry",
        href: "/contact",
        note: "Discuss whether your scope fits a solo studio build.",
      },
    ],
  },
  {
    slug: "nextjs-vs-wordpress-sri-lanka-businesses",
    title: "Next.js vs. WordPress for Business Websites & Booking Systems in Sri Lanka",
    description:
      "Technical and practical comparison of Next.js (React) and WordPress for Sri Lankan businesses, covering mobile speed, security, SEO, plugin maintenance, and custom booking workflows.",
    category: "Architecture",
    searchIntent: "Technology selection",
    directAnswer:
      "WordPress works well when non-technical staff publish frequent blog posts using standard templates and don't need custom software workflows. Next.js is stronger for service businesses, growing brands, and booking/management platforms that require fast mobile Core Web Vitals, custom interactive UX, tight security without third-party plugin bloat, and seamless integration with custom PostgreSQL databases.",
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-20",
    readingTime: "6 min read",
    keywords: [
      "Next.js vs WordPress",
      "Next.js developer Sri Lanka",
      "React developer Sri Lanka",
      "custom website vs website builders",
    ],
    sections: [
      {
        id: "performance-and-security",
        heading: "Mobile speed, security, and ongoing maintenance",
        paragraphs: [
          "Many Sri Lankan small-business WordPress sites accumulate 15 to 25 plugins for forms, SEO, page builders, caching, and booking calendars. Each plugin adds CSS/JS weight on mobile networks and requires ongoing security patching.",
          "With Next.js, React Server Components ship minimal JavaScript, images auto-convert to WebP/AVIF, pages pre-render cleanly at the edge, and there are zero vulnerable third-party PHP plugins to patch every month.",
        ],
        table: {
          caption: "Next.js vs. WordPress for Sri Lankan Small & Growing Businesses",
          headers: ["Criteria", "Next.js + Managed Database", "WordPress + Plugins"],
          rows: [
            [
              "Mobile Speed & Core Web Vitals",
              "Very fast by default (minimal JS, edge caching, AVIF/WebP)",
              "Depends heavily on theme weight, hosting, and caching plugins",
            ],
            [
              "Security Surface",
              "No PHP plugin ecosystem; smaller attack surface",
              "Requires regular core, theme, and plugin security updates",
            ],
            [
              "Custom Booking / CRM / ERP",
              "Built directly around your exact workflow in TypeScript & SQL",
              "Relies on generic plugins that can conflict or lock features behind add-ons",
            ],
            [
              "Self-Editing Content",
              "Clean custom admin tailored to your exact fields",
              "Built-in visual editor familiar to many marketers",
            ],
          ],
        },
      },
      {
        id: "when-wordpress-still-makes-sense",
        heading: "When WordPress is still a practical choice",
        paragraphs: [
          "If a business wants a rapid, lower-budget informational site with an in-house marketing editor who already knows WordPress and needs zero bespoke software logic, WordPress remains viable, provided hosting is reliable and plugins are kept minimal.",
          "However, as soon as you need custom client portals, appointment logic, multi-currency regional views, or fast international performance from Sri Lanka to Australia, the UK, and the US, a custom Next.js architecture pays off quickly.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is Next.js good for Google SEO and AI search?",
        answer:
          "Yes. Because Next.js renders full semantic HTML on the server (SSR/SSG) with built-in Metadata APIs, dynamic sitemaps, and clean JSON-LD structured data, search engines and AI retrieval crawlers read every heading, service detail, and FAQ without waiting for client-side JavaScript.",
      },
    ],
    relatedLinks: [
      {
        label: "Website Development Service",
        href: "/services/website-development",
        note: "Fast, mobile-first websites engineered with modern Next.js architecture.",
      },
      {
        label: "Web Development in Kandy",
        href: "/web-development-kandy",
        note: "Work directly with a Next.js & full-stack developer in Kandy.",
      },
    ],
  },
];

export function getInsightBySlug(slug: string): InsightArticle | null {
  return INSIGHTS_ARTICLES.find((a) => a.slug === slug) ?? null;
}
