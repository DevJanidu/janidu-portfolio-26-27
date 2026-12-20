import { Hero } from "@/components/hero";
import { LiveProjectShowcase } from "@/components/live-project-showcase";
import { Projects } from "@/components/projects";
import { WorkErpVideoShowcase } from "@/components/work-erp-video-showcase";
import { DynamicCategoriesSection } from "@/components/dynamic-categories-section";
import { AnnouncementBanner } from "@/components/announcement-banner";
import { ProcessSection } from "@/components/process-section";
import { FaqSection } from "@/components/faq-section";
import { ReviewsPreview } from "@/components/reviews-preview";
import { About } from "@/components/about";
import { Contact } from "@/components/contact";
import { JsonLd } from "@/components/json-ld";
import type { Metadata } from "next";
import { defaultFaqs, profile } from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqJsonLd, buildWebPageJsonLd } from "@/lib/seo/schema";
import { getPriceRegion, resolveServiceRegionalOffer } from "@/lib/pricing/regions";

export const metadata: Metadata = buildPageMetadata({
  title: "Freelance Web Developer in Kandy, Sri Lanka | JaniduDev Studio",
  description:
    "JaniduDev Studio is an independent web development and software studio founded by Janidu Dhakshitha Yapa in Kandy, Sri Lanka, building custom websites, booking systems, and business software.",
  path: "/",
  absoluteTitle: true,
});
import {
  computeReviewSummary,
  getFeaturedReviews,
  getPublishedReviews,
} from "@/lib/reviews";
import {
  getPublicCategories,
  getPublicCustomSections,
  getPublicFaqs,
  getPublicProjects,
  getPublicRegionalPricing,
  getPublicServices,
  getPublicSiteSettings,
} from "@/lib/cms/queries";

export const revalidate = 60;

export default async function HomePage() {
  const [
    allReviews,
    featuredReviews,
    publishedProjects,
    categories,
    siteSettings,
    services,
    customSections,
    dbFaqs,
    regionalPricing,
    priceRegion,
  ] = await Promise.all([
    getPublishedReviews(),
    getFeaturedReviews(3),
    getPublicProjects(),
    getPublicCategories(),
    getPublicSiteSettings(),
    getPublicServices(),
    getPublicCustomSections(),
    getPublicFaqs(),
    getPublicRegionalPricing().catch(() => null),
    getPriceRegion(),
  ]);

  const reviewSummary = computeReviewSummary(allReviews);
  const liveShowcaseItems = publishedProjects.filter(
    (p) => p.showInLiveShowcase && Boolean(p.demoUrl || p.liveUrl)
  );
  const faqsToShow = dbFaqs.length > 0 ? dbFaqs : defaultFaqs;

  const homePageJsonLd = buildWebPageJsonLd({
    path: "/",
    name: `${profile.publicName} | Freelance Web & Software Development in Kandy, Sri Lanka`,
    description:
      "Custom websites, web applications, online booking systems, and business software solutions built in Kandy, Sri Lanka.",
  });
  const faqJsonLd = buildFaqJsonLd(faqsToShow);

  const projectOptionsForContact = publishedProjects.map((p) => ({
    slug: p.slug,
    title: p.title,
    thumbnailUrl: p.thumbnailUrl || p.coverUrl,
  }));

  const activeAnnouncementRow = customSections.find(
    (s) => s.templateType === "announcement"
  );
  const activeAnnouncement = activeAnnouncementRow
    ? {
        id: activeAnnouncementRow.id,
        heading: String(
          activeAnnouncementRow.contentJson?.heading ||
            activeAnnouncementRow.title ||
            ""
        ),
        body: String(activeAnnouncementRow.contentJson?.body || ""),
        ctaLabel: String(activeAnnouncementRow.contentJson?.ctaLabel || ""),
        ctaHref: String(activeAnnouncementRow.contentJson?.ctaHref || "/#contact"),
        logoUrl: activeAnnouncementRow.contentJson?.logoUrl
          ? String(activeAnnouncementRow.contentJson.logoUrl)
          : undefined,
        badgeText: activeAnnouncementRow.contentJson?.badgeText
          ? String(activeAnnouncementRow.contentJson.badgeText)
          : undefined,
        socials: {
          whatsapp: activeAnnouncementRow.contentJson?.whatsappUrl
            ? String(activeAnnouncementRow.contentJson.whatsappUrl)
            : undefined,
          facebook: activeAnnouncementRow.contentJson?.facebookUrl
            ? String(activeAnnouncementRow.contentJson.facebookUrl)
            : undefined,
          instagram: activeAnnouncementRow.contentJson?.instagramUrl
            ? String(activeAnnouncementRow.contentJson.instagramUrl)
            : undefined,
          tiktok: activeAnnouncementRow.contentJson?.tiktokUrl
            ? String(activeAnnouncementRow.contentJson.tiktokUrl)
            : undefined,
        },
      }
    : null;

  return (
    <>
      <JsonLd data={homePageJsonLd} />
      {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}
      <AnnouncementBanner announcement={activeAnnouncement} />
      <Hero
        hasLiveShowcase={liveShowcaseItems.length > 0}
        projectCount={publishedProjects.length}
        categoryCount={categories.length}
      />
      <LiveProjectShowcase items={liveShowcaseItems} />
      <Projects projects={publishedProjects} categoryCount={categories.length} />
      <WorkErpVideoShowcase />
      <DynamicCategoriesSection
        categories={categories}
        services={services.map((svc) => ({ ...svc, resolvedPriceDisplay: resolveServiceRegionalOffer(svc, regionalPricing, priceRegion).priceDisplay }))}
        showServicesSection={Boolean(siteSettings?.showServicesSection)}
        customSections={customSections}
      />
      <ProcessSection />
      <FaqSection items={faqsToShow} />
      <ReviewsPreview reviews={featuredReviews} summary={reviewSummary} />
      <About />
      <Contact availableProjects={projectOptionsForContact} />
    </>
  );
}
