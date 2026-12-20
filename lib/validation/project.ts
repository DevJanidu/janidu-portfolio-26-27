import { z } from "zod";

export const safeHttpUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === "http:" || u.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "URL must start with http:// or https://" }
  );

export const PROJECT_PUBLICATION_STATUSES = ["draft", "published", "archived"] as const;
export type ProjectPublicationStatus = (typeof PROJECT_PUBLICATION_STATUSES)[number];

export const PROJECT_LIFECYCLE_STATUSES = ["in_progress", "completed"] as const;
export type ProjectLifecycleStatus = (typeof PROJECT_LIFECYCLE_STATUSES)[number];

export const PROJECT_CLASSIFICATIONS = [
  "client_work",
  "design_concept",
  "demo",
  "personal",
] as const;
export type ProjectClassification = (typeof PROJECT_CLASSIFICATIONS)[number];

export const SERVICE_CATEGORIES = [
  "website_development",
  "business_software",
  "creative_services",
] as const;
export type ServiceCategoryKey = (typeof SERVICE_CATEGORIES)[number];

export const projectGalleryItemSchema = z.object({
  mediaId: z.string().min(1),
  deviceType: z.enum(["desktop", "mobile", "gallery"]).default("desktop"),
  title: z.string().max(140).optional().default(""),
  caption: z.string().max(400).optional().default(""),
  altText: z.string().max(240).optional().default(""),
});

export const customLinkSchema = z.object({
  label: z.string().trim().min(1).max(60),
  url: safeHttpUrlSchema.refine((v) => v.length > 0, "Link URL is required"),
});

export const projectCreateSchema = z.object({
  title: z.string().trim().min(2, "Please enter a project name.").max(120),
  slug: z.string().trim().max(100).optional(),
  categoryId: z.string().trim().optional().nullable(),
  serviceCategory: z.enum(SERVICE_CATEGORIES).optional().nullable(),
  classification: z.enum(PROJECT_CLASSIFICATIONS).default("design_concept"),
  projectType: z.string().trim().max(120).optional().default(""),
  shortDescription: z.string().trim().max(500).optional().default(""),
  fullDescription: z.string().trim().max(6000).optional().default(""),
  briefText: z.string().trim().max(2500).optional().default(""),
  whatIBuiltJson: z.array(z.string().trim().max(300)).max(30).optional().default([]),
  verifiedOutcomesJson: z.array(z.string().trim().max(300)).max(20).optional().default([]),
  palette: z.string().trim().max(120).optional().nullable(),
  clientName: z.string().trim().max(120).optional().nullable(),
  clientPermissionConfirmed: z.boolean().optional().default(false),
  country: z.string().trim().max(80).optional().nullable(),
  completedAt: z.string().trim().max(20).optional().nullable(),
  liveUrl: safeHttpUrlSchema.optional().nullable(),
  demoUrl: safeHttpUrlSchema.optional().nullable(),
  customLinksJson: z.array(customLinkSchema).max(10).optional().default([]),
  thumbnailMediaId: z.string().trim().optional().nullable(),
  coverMediaId: z.string().trim().optional().nullable(),
  videoMediaId: z.string().trim().optional().nullable(),
  showInLiveShowcase: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false),
  showOnHomepage: z.boolean().optional().default(true),
  lifecycleStatus: z.enum(PROJECT_LIFECYCLE_STATUSES).optional().default("completed"),
  status: z.enum(PROJECT_PUBLICATION_STATUSES).optional().default("draft"),
  isVisible: z.boolean().optional().default(true),
  seoTitle: z.string().trim().max(120).optional().nullable(),
  seoDescription: z.string().trim().max(300).optional().nullable(),
  galleryMediaIds: z.array(projectGalleryItemSchema).max(30).optional(),
});

export const projectPatchSchema = projectCreateSchema.partial();

export const faqPayloadSchema = z.object({
  id: z.string().optional(),
  question: z.string().trim().min(5, "Please enter a question.").max(260),
  answer: z.string().trim().min(10, "Please enter an answer.").max(2500),
  category: z.string().trim().max(60).optional().default("general"),
  displayOrder: z.number().int().min(0).max(999).optional(),
  isVisible: z.boolean().optional().default(true),
});

export function getProjectClassificationLabel(classification: string): string {
  switch (classification) {
    case "client_work":
      return "Client Case Study";
    case "personal":
      return "Previous Work";
    case "demo":
      return "Live Demo";
    default:
      return "Design Concept";
  }
}

export function normalizeClassificationGroup(
  classification: string
): "case_study" | "previous_work" | "design_concept" {
  if (classification === "client_work") return "case_study";
  if (classification === "personal") return "previous_work";
  return "design_concept";
}
