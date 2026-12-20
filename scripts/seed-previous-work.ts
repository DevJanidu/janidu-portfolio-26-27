import { config } from "dotenv";
config({ path: ".env.local" });
config();

import fs from "node:fs";
import path from "node:path";
import { getDb, getSql, schema } from "../lib/db";
import { invalidateCacheTags } from "../lib/cache/redis";

interface CategorySeed {
  id: string;
  name: string;
  slug: string;
  sectionTitle: string;
  sectionSubtitle: string;
  description: string;
  displayOrder: number;
  serviceCategory: "website_development" | "business_software" | "creative_services";
  seoTitle: string;
  seoDescription: string;
}

interface PreviousWorkSeed {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  serviceCategory: "website_development" | "business_software" | "creative_services";
  projectType: string;
  shortDescription: string;
  fullDescription: string;
  whatIBuilt: string[];
  liveUrl?: string;
  demoUrl?: string;
  heroFileName: string;
  width: number;
  height: number;
  displayOrder: number;
  isFeatured: boolean;
  showInLiveShowcase: boolean;
  seoTitle: string;
  seoDescription: string;
}

const CATEGORIES_TO_UPSERT: CategorySeed[] = [
  {
    id: "cat_tourism_hospitality",
    name: "Tourism & Hospitality",
    slug: "tourism-hospitality",
    sectionTitle: "Tourism & Hospitality Websites",
    sectionSubtitle: "Tour operators, private guides, and travel experiences in Sri Lanka",
    description:
      "Fast, mobile-first websites with itinerary discovery, WhatsApp planning, and direct enquiry capture for Sri Lankan tour operators and hospitality brands.",
    displayOrder: 2,
    serviceCategory: "website_development",
    seoTitle: "Tourism & Travel Website Design in Sri Lanka | JaniduDev Studio",
    seoDescription:
      "Explore tourism, tour guide, and hospitality websites built by JaniduDev Studio with itinerary guides and direct WhatsApp enquiries.",
  },
  {
    id: "cat_food_catering",
    name: "Food & Catering",
    slug: "food-catering",
    sectionTitle: "Food Delivery & Catering Websites",
    sectionSubtitle: "Menus, culinary storytelling, and event quotation requests",
    description:
      "Editorial food delivery and bespoke catering websites crafted to highlight signature dishes and turn visitors into event enquiries.",
    displayOrder: 3,
    serviceCategory: "website_development",
    seoTitle: "Restaurant & Catering Website Development | JaniduDev Studio",
    seoDescription:
      "Custom food delivery and catering websites with curated menus, culinary galleries, and direct quote forms.",
  },
  {
    id: "cat_creative_editorial",
    name: "Creative & Editorial",
    slug: "creative-editorial",
    sectionTitle: "Creative & Editorial Portfolios",
    sectionSubtitle: "Reading-first websites for writers, performers, and independent studios",
    description:
      "Typography-led portfolio websites that give writers, artists, and cultural practitioners a clear editorial presence and direct collaboration enquiries.",
    displayOrder: 4,
    serviceCategory: "website_development",
    seoTitle: "Creative & Author Portfolio Websites | JaniduDev Studio",
    seoDescription:
      "Reading-first portfolio websites for poets, writers, performers, and creative professionals by JaniduDev Studio.",
  },
  {
    id: "cat_saas_software",
    name: "Web Apps & Software",
    slug: "web-apps-software",
    sectionTitle: "Web Applications & Business Software",
    sectionSubtitle: "Interactive workspaces, ERP dashboards, and SaaS platforms",
    description:
      "Custom full-stack web applications, ERP management systems, study workspaces, and digital catalogs engineered with Next.js and modern databases.",
    displayOrder: 5,
    serviceCategory: "business_software",
    seoTitle: "Web Applications & ERP Software Development | JaniduDev Studio",
    seoDescription:
      "Explore web applications, study workspaces, and salon ERP management software built by JaniduDev Studio.",
  },
];

const PREVIOUS_WORK_PROJECTS: PreviousWorkSeed[] = [
  {
    id: "prj_prev_seren-isle",
    title: "Seren Isle",
    slug: "seren-isle",
    categoryId: "cat_tourism_hospitality",
    serviceCategory: "website_development",
    projectType: "Private Sri Lanka Travel & Tour Website",
    shortDescription:
      "Private Sri Lanka tour website featuring curated island routes, destination guides, signature experiences, and a custom trip planner.",
    fullDescription:
      "Seren Isle presents private tailor-made Sri Lanka journeys from the tea hills to the southern coast, pairing destination guides (Sigiriya, Ella, Galle, Yala, and Minneriya) with a step-by-step trip builder and direct enquiry flow.",
    whatIBuilt: [
      "Full-bleed editorial hero showcasing coastal Sri Lanka with dual trip-planning CTAs",
      "Curated tour collection highlighting Kandy, Ella, and Galle routes with clear highlights",
      "Interactive experience accordion covering wildlife safaris, heritage trails, and rail journeys",
      "Date and duration trip planner connected cleanly to direct tour enquiries",
    ],
    liveUrl: "https://seren-isle.vercel.app/",
    demoUrl: "https://seren-isle.vercel.app/",
    heroFileName: "seren-isle-hero.png",
    width: 1440,
    height: 810,
    displayOrder: 1,
    isFeatured: true,
    showInLiveShowcase: true,
    seoTitle: "Seren Isle — Private Sri Lanka Travel Website | Previous Work by JaniduDev Studio",
    seoDescription:
      "Explore Seren Isle, a private Sri Lanka travel website with destination guides, signature experiences, and custom itinerary planning built by JaniduDev Studio.",
  },
  {
    id: "prj_prev_theo-tuk-tuk",
    title: "Theo Tuk Tuk Tours",
    slug: "theo-tuk-tuk-tours",
    categoryId: "cat_tourism_hospitality",
    serviceCategory: "website_development",
    projectType: "Local Kandy Tour Website",
    shortDescription:
      "Mobile-friendly website for a local Kandy tuk-tuk guide highlighting city heritage routes, Hanthana tea hills, and instant WhatsApp planning.",
    fullDescription:
      "Built for local Kandy sightseeing and tea-country excursions, Theo Tuk Tuk Tours makes it simple for travellers to compare routes around the Temple of the Sacred Tooth Relic, Bahirawakanda, Royal Botanical Gardens, and Hanthana Hills and message directly on WhatsApp.",
    whatIBuilt: [
      "Widescreen hero capturing Kandy tea hills with direct tour exploration and WhatsApp buttons",
      "Structured comparison of Kandy City Tour and Tea & Countryside Tour itineraries",
      "Stop-by-stop destination previews for local heritage landmarks and scenic viewpoints",
      "Fast mobile navigation focused on direct tourist contact and flexible hotel pickup",
    ],
    liveUrl: "https://theo-tuk-tuk.vercel.app/",
    demoUrl: "https://theo-tuk-tuk.vercel.app/",
    heroFileName: "theo-tuk-tuk-tours-hero.png",
    width: 1440,
    height: 810,
    displayOrder: 2,
    isFeatured: true,
    showInLiveShowcase: true,
    seoTitle: "Theo Tuk Tuk Tours — Kandy Tour Website | Previous Work by JaniduDev Studio",
    seoDescription:
      "Theo Tuk Tuk Tours website designed and developed by JaniduDev Studio for local Kandy sightseeing tours and direct WhatsApp trip planning.",
  },
  {
    id: "prj_prev_ceylon-table",
    title: "Ceylon Table",
    slug: "ceylon-table",
    categoryId: "cat_food_catering",
    serviceCategory: "website_development",
    projectType: "Sri Lankan Food Delivery & Catering Website",
    shortDescription:
      "Warm culinary website for home-cooked Sri Lankan food delivery and bespoke event catering featuring menus, story sections, and quote enquiries.",
    fullDescription:
      "Ceylon Table highlights small-batch banana-leaf lamprais, fragrant yellow rice feasts, slow-simmered curries, and crisp handcrafted short eats platters for private home dining and contemporary events.",
    whatIBuilt: [
      "Atmospheric dark culinary hero showcasing fresh spices alongside Get a Quote & Menu CTAs",
      "Editorial culinary story block explaining traditional Sri Lankan spice preparation",
      "Dedicated Menus, Catering, and Gallery routes for effortless dish browsing",
      "Direct event quotation flow tailored for intimate dinners and catered gatherings",
    ],
    liveUrl: "https://ceylon-table.vercel.app/",
    demoUrl: "https://ceylon-table.vercel.app/",
    heroFileName: "ceylon-table-hero.png",
    width: 1440,
    height: 810,
    displayOrder: 3,
    isFeatured: true,
    showInLiveShowcase: true,
    seoTitle: "Ceylon Table — Culinary & Catering Website | Previous Work by JaniduDev Studio",
    seoDescription:
      "Ceylon Table Sri Lankan food delivery and catering website built by JaniduDev Studio with interactive storytelling, menus, and quote enquiries.",
  },
  {
    id: "prj_prev_salon-website",
    title: "Salon Website",
    slug: "salon-website",
    categoryId: "cat_salons",
    serviceCategory: "website_development",
    projectType: "Hair Styling, Extensions & Bridal Website",
    shortDescription:
      "Refined salon website showcase structured around hair cutting, dimensional balayage, discreet extensions, bridal artistry, and appointment requests.",
    fullDescription:
      "Designed for luxury hair styling and bridal studios, Salon Website pairs serene editorial typography with specialty breakdowns covering bespoke cutting, colour & balayage, discreet extensions, bridal styling trials, and FAQs.",
    whatIBuilt: [
      "Editorial hero presentation highlighting core salon specialties and appointment CTAs",
      "Structured specialty tags covering cutting, colour, extensions, bridal hair, and consultations",
      "Dedicated navigation routes for Services, Extensions, Bridal, Gallery, and FAQs",
      "Calm consultation-focused UX tailored to convert high-trust salon bookings",
    ],
    demoUrl: "https://preview-janidudevstudio.vercel.app/",
    heroFileName: "salon-website-hero.png",
    width: 1440,
    height: 810,
    displayOrder: 4,
    isFeatured: true,
    showInLiveShowcase: true,
    seoTitle: "Salon Website — Luxury Hair & Bridal Website | Previous Work by JaniduDev Studio",
    seoDescription:
      "Hair styling, colour, extensions, and bridal hair website preview created by JaniduDev Studio with appointment booking navigation.",
  },
  {
    id: "prj_prev_words-by-sade",
    title: "Words by Sade",
    slug: "words-by-sade",
    categoryId: "cat_creative_editorial",
    serviceCategory: "website_development",
    projectType: "Poetry & Performance Portfolio Website",
    shortDescription:
      "Reading-first portfolio for poet, writer, performer, and community advocate Folasade Fasoyiro spanning written work, stage, community, and gallery.",
    fullDescription:
      "Words by Sade delivers an expressive, reading-first digital portfolio for Folasade Fasoyiro, uniting poetry, theatre performance, and community advocacy in warm editorial typography with clear collaboration pathways.",
    whatIBuilt: [
      "Warm expressive hero layout balancing bold serif-contrast typography and portrait framing",
      "Dedicated sections for Poetry, Stage performance, Community culture work, and Gallery",
      "Clear collaborator CTA header routing partners and event organisers directly",
      "Accessible reading hierarchy tailored for long-form writing and spoken-word showcases",
    ],
    demoUrl: "https://words-by-sade.vercel.app/",
    heroFileName: "words-by-sade-hero.png",
    width: 1440,
    height: 810,
    displayOrder: 5,
    isFeatured: true,
    showInLiveShowcase: true,
    seoTitle: "Words by Sade — Editorial Portfolio | Previous Work by JaniduDev Studio",
    seoDescription:
      "Reading-first poetry, performance, and community portfolio design by JaniduDev Studio.",
  },
  {
    id: "prj_prev_orvion",
    title: "Orvion",
    slug: "orvion",
    categoryId: "cat_saas_software",
    serviceCategory: "website_development",
    projectType: "Digital Subscriptions Storefront",
    shortDescription:
      "Clean subscription catalog web app comparing shared LKR pricing across AI, design, video, and music tools with WhatsApp checkout.",
    fullDescription:
      "ORVION streamlines browsing shared digital subscriptions with transparent LKR pricing previews, an interactive platform switcher covering AI, design, video editing, and entertainment tools, FAQ guidance, and direct WhatsApp ordering.",
    whatIBuilt: [
      "Interactive card deck hero highlighting major AI and creative platforms at a glance",
      "Live subscription preview switcher with clear LKR pricing and access periods",
      "Three-step ordering workflow guiding customers from app selection to WhatsApp",
      "Dedicated catalog, pricing, How It Works, and FAQ architecture",
    ],
    liveUrl: "https://orvion-sage.vercel.app/",
    demoUrl: "https://orvion-sage.vercel.app/",
    heroFileName: "orvion-hero.png",
    width: 1440,
    height: 810,
    displayOrder: 6,
    isFeatured: false,
    showInLiveShowcase: false,
    seoTitle: "Orvion — Subscription Storefront | Previous Work by JaniduDev Studio",
    seoDescription:
      "ORVION shared digital subscriptions catalog web app with interactive pricing previews and WhatsApp ordering by JaniduDev Studio.",
  },
  {
    id: "prj_prev_acadence",
    title: "Acadence",
    slug: "acadence",
    categoryId: "cat_saas_software",
    serviceCategory: "business_software",
    projectType: "AI Study Planner & Learning Web App",
    shortDescription:
      "Personal study planner and Aven AI learning workspace featuring subject progress tracking, weekly focus streaks, study circles, and analytics.",
    fullDescription:
      "Acadence combines structured subject planning, weekly study targets, deadline tracking, collaborative study circles, and Aven AI study support inside a cohesive full-stack learning application.",
    whatIBuilt: [
      "SaaS product landing page with live interactive workspace preview built into the hero",
      "Personal study dashboard tracking daily focus time, weekly streaks, and subject progress",
      "Sidebar modules covering Study Planner, Analytics, Goals, Study Circles, and Library",
      "Dark/light interface support alongside dedicated pricing, privacy, and FAQ sections",
    ],
    liveUrl: "https://acadence.janidudev.com/",
    demoUrl: "https://acadence.janidudev.com/",
    heroFileName: "acadence-hero.png",
    width: 1440,
    height: 810,
    displayOrder: 7,
    isFeatured: false,
    showInLiveShowcase: false,
    seoTitle: "Acadence — AI Learning Workspace | Previous Work by JaniduDev Studio",
    seoDescription:
      "Acadence personal study planner and AI learning workspace developed by JaniduDev Studio.",
  },
  {
    id: "prj_prev_salon-erp",
    title: "Salon ERP",
    slug: "salon-erp",
    categoryId: "cat_saas_software",
    serviceCategory: "business_software",
    projectType: "Salon & Spa Management System (ERP)",
    shortDescription:
      "Full salon operations ERP system with Appointments, Point of Sale, Invoicing, Customer CRM, Inventory, Purchasing, Staff Attendance, and Revenue Reports.",
    fullDescription:
      "Built for end-to-end salon operations (Lumière Salon — Management System), Salon ERP brings daily appointments, point-of-sale billing, customer records, inventory control, supplier purchase orders, staff schedules, and multi-method payment analytics into one dark-mode workspace.",
    whatIBuilt: [
      "Executive owner dashboard tracking today's appointments, sales breakdown, and monthly revenue",
      "Operations suite covering Appointments, Point of Sale, Invoices, and Customer CRM",
      "Catalog, Inventory, Purchase Orders, Suppliers, and Expense tracking modules",
      "People & Insights modules for staff attendance, leave, loyalty programs, and revenue charts",
    ],
    demoUrl: "https://salon-erp-xi.vercel.app/",
    heroFileName: "salon-erp-hero.png",
    width: 1440,
    height: 810,
    displayOrder: 8,
    isFeatured: false,
    showInLiveShowcase: true,
    seoTitle: "Salon ERP — Business Management Dashboard | Previous Work by JaniduDev Studio",
    seoDescription:
      "Interactive Salon ERP management dashboard with POS, appointments, inventory, staff attendance, and financial reporting by JaniduDev Studio.",
  },
  {
    id: "prj_prev_eco-space",
    title: "Eco Space",
    slug: "eco-space",
    categoryId: "cat_professional",
    serviceCategory: "website_development",
    projectType: "Residential & Commercial Cleaning Website",
    shortDescription:
      "Conversion-focused cleaning business website covering homes, offices, and post-construction cleans with instant quote CTAs, blogs, and client portal links.",
    fullDescription:
      "Eco Space delivers a clear service showcase for residential, commercial, and post-construction cleaning services, pairing prominent quote CTAs with trust highlights, service pages, customer portal entry, and blog support.",
    whatIBuilt: [
      "High-clarity service hero built for instant quote requests and service exploration",
      "Structured multi-page layout spanning Services, Our Story, Blogs, Contact, and Login/Register",
      "Promotional offer bar and clear service promise highlights for homeowner and business leads",
      "Mobile-responsive layout tailored for local commercial and residential service enquiries",
    ],
    liveUrl: "https://eco-space-janidu-dev.vercel.app/",
    demoUrl: "https://eco-space-janidu-dev.vercel.app/",
    heroFileName: "eco-space-hero.png",
    width: 1440,
    height: 900,
    displayOrder: 9,
    isFeatured: false,
    showInLiveShowcase: false,
    seoTitle: "Eco Space — Cleaning Services Website | Previous Work by JaniduDev Studio",
    seoDescription:
      "Eco Space residential, commercial, and post-construction cleaning website developed by JaniduDev Studio.",
  },
];

async function run() {
  const db = getDb();
  const sql = getSql();

  await sql.query(`
    ALTER TABLE project_categories
      ADD COLUMN IF NOT EXISTS thumbnail_media_id text REFERENCES media_assets(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS lifecycle_status text NOT NULL DEFAULT 'completed',
      ADD COLUMN IF NOT EXISTS service_category text,
      ADD COLUMN IF NOT EXISTS client_permission_confirmed boolean NOT NULL DEFAULT false
  `);
  const projectsDir = path.join(process.cwd(), "public", "assets", "projects");

  for (const cat of CATEGORIES_TO_UPSERT) {
    await db
      .insert(schema.projectCategories)
      .values({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        sectionTitle: cat.sectionTitle,
        sectionSubtitle: cat.sectionSubtitle,
        description: cat.description,
        displayOrder: cat.displayOrder,
        lifecycleStatus: "completed",
        serviceCategory: cat.serviceCategory,
        clientPermissionConfirmed: false,
        status: "published",
        isVisible: true,
        seoTitle: cat.seoTitle,
        seoDescription: cat.seoDescription,
      })
      .onConflictDoUpdate({
        target: schema.projectCategories.id,
        set: {
          name: cat.name,
          slug: cat.slug,
          sectionTitle: cat.sectionTitle,
          sectionSubtitle: cat.sectionSubtitle,
          description: cat.description,
          displayOrder: cat.displayOrder,
          lifecycleStatus: "completed",
          serviceCategory: cat.serviceCategory,
          status: "published",
          isVisible: true,
          seoTitle: cat.seoTitle,
          seoDescription: cat.seoDescription,
          deletedAt: null,
          updatedAt: new Date(),
        },
      });
    console.log(`Upserted category: ${cat.name} (${cat.slug})`);
  }

  for (const proj of PREVIOUS_WORK_PROJECTS) {
    const filePath = path.join(projectsDir, proj.heroFileName);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing hero screenshot file: ${filePath}`);
    }
    const stat = fs.statSync(filePath);
    if (stat.size < 1000) {
      throw new Error(`Invalid hero screenshot file (too small): ${filePath}`);
    }

    const mediaId = `med_prev_${proj.slug}`;
    const publicUrl = `/assets/projects/${proj.heroFileName}`;

    await db
      .insert(schema.mediaAssets)
      .values({
        id: mediaId,
        storageProvider: "local_static",
        url: publicUrl,
        objectKey: `projects/${proj.heroFileName}`,
        fileName: proj.heroFileName,
        mimeType: "image/png",
        sizeBytes: stat.size,
        width: proj.width,
        height: proj.height,
        altText: `${proj.title} hero section preview`,
        folder: "projects",
      })
      .onConflictDoUpdate({
        target: schema.mediaAssets.id,
        set: {
          storageProvider: "local_static",
          url: publicUrl,
          objectKey: `projects/${proj.heroFileName}`,
          fileName: proj.heroFileName,
          mimeType: "image/png",
          sizeBytes: stat.size,
          width: proj.width,
          height: proj.height,
          altText: `${proj.title} hero section preview`,
          folder: "projects",
          deletedAt: null,
        },
      });

    await db
      .insert(schema.projects)
      .values({
        id: proj.id,
        categoryId: proj.categoryId,
        title: proj.title,
        slug: proj.slug,
        classification: "personal",
        projectType: proj.projectType,
        shortDescription: proj.shortDescription,
        fullDescription: proj.fullDescription,
        briefText: "",
        whatIBuiltJson: proj.whatIBuilt,
        verifiedOutcomesJson: [],
        palette: null,
        clientName: null,
        country: null,
        completedAt: null,
        liveUrl: proj.liveUrl || null,
        demoUrl: proj.demoUrl || null,
        customLinksJson: [],
        thumbnailMediaId: mediaId,
        coverMediaId: mediaId,
        videoMediaId: null,
        showInLiveShowcase: proj.showInLiveShowcase,
        isFeatured: proj.isFeatured,
        showOnHomepage: true,
        displayOrder: proj.displayOrder,
        lifecycleStatus: "completed",
        serviceCategory: proj.serviceCategory,
        clientPermissionConfirmed: false,
        status: "published",
        isVisible: true,
        seoTitle: proj.seoTitle,
        seoDescription: proj.seoDescription,
      })
      .onConflictDoUpdate({
        target: schema.projects.id,
        set: {
          categoryId: proj.categoryId,
          title: proj.title,
          slug: proj.slug,
          classification: "personal",
          projectType: proj.projectType,
          shortDescription: proj.shortDescription,
          fullDescription: proj.fullDescription,
          whatIBuiltJson: proj.whatIBuilt,
          liveUrl: proj.liveUrl || null,
          demoUrl: proj.demoUrl || null,
          thumbnailMediaId: mediaId,
          coverMediaId: mediaId,
          showInLiveShowcase: proj.showInLiveShowcase,
          isFeatured: proj.isFeatured,
          showOnHomepage: true,
          displayOrder: proj.displayOrder,
          lifecycleStatus: "completed",
          serviceCategory: proj.serviceCategory,
          clientPermissionConfirmed: false,
          status: "published",
          isVisible: true,
          seoTitle: proj.seoTitle,
          seoDescription: proj.seoDescription,
          deletedAt: null,
          updatedAt: new Date(),
        },
      });

    console.log(
      `Seeded #${proj.displayOrder} ${proj.title} (/projects/${proj.slug}) -> ${publicUrl} (${Math.round(stat.size / 1024)} KB)`
    );
  }

  await invalidateCacheTags(["projects", "categories", "media", "overview"]);
  console.log("Invalidated CMS cache tags: projects, categories, media, overview");
}

run()
  .then(() => {
    console.log("Done seeding 9 previous-work projects.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Failed seeding previous work:", err);
    process.exit(1);
  });

