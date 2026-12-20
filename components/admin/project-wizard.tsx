"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { MediaPickerModal } from "@/components/admin/media-picker-modal";

interface CategoryOption {
  id: string;
  name: string;
}

interface GalleryItem {
  mediaId: string;
  url: string;
  deviceType: "desktop" | "mobile" | "gallery";
  title: string;
  caption: string;
  altText: string;
}

interface ProjectWizardProps {
  projectId?: string;
}

const STEPS = [
  { id: 1, label: "1. Details" },
  { id: 2, label: "2. Images" },
  { id: 3, label: "3. Links & SEO" },
  { id: 4, label: "4. Preview & Publish" },
];

function makeSlug(v: string) {
  return v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

export function ProjectWizard({ projectId }: ProjectWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(Boolean(projectId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [pickerMode, setPickerMode] = useState<"thumbnail" | "cover" | "gallery" | null>(null);
  const [savedId, setSavedId] = useState<string | undefined>(projectId);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [serviceCategory, setServiceCategory] = useState<
    "" | "website_development" | "business_software" | "creative_services"
  >("website_development");
  const [classification, setClassification] = useState<
    "client_work" | "design_concept" | "demo" | "personal"
  >("design_concept");
  const [lifecycleStatus, setLifecycleStatus] = useState<"in_progress" | "completed">("completed");
  const [pubStatus, setPubStatus] = useState<"draft" | "published" | "archived">("draft");
  const [projectType, setProjectType] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [briefText, setBriefText] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientPermissionConfirmed, setClientPermissionConfirmed] = useState(false);
  const [country, setCountry] = useState("");
  const [palette, setPalette] = useState("");
  const [completedAt, setCompletedAt] = useState("");
  const [whatIBuiltText, setWhatIBuiltText] = useState("");
  const [verifiedOutcomesText, setVerifiedOutcomesText] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [customLinks, setCustomLinks] = useState<Array<{ label: string; url: string }>>([]);
  const [thumbnailMediaId, setThumbnailMediaId] = useState<string | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [coverMediaId, setCoverMediaId] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [showOnHomepage, setShowOnHomepage] = useState(true);
  const [showInLiveShowcase, setShowInLiveShowcase] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.items || []))
      .catch(() => {});

    if (projectId) {
      fetch(`/api/admin/projects/${projectId}`)
        .then((r) => r.json())
        .then((d) => {
          const p = d.item;
          if (!p) return;
          setTitle(p.title || "");
          setSlug(p.slug || "");
          setCategoryId(p.categoryId || "");
          setServiceCategory(p.serviceCategory || "website_development");
          setClassification(
            p.classification === "client_work" || p.classification === "personal" || p.classification === "demo"
              ? p.classification
              : "design_concept"
          );
          setLifecycleStatus(p.lifecycleStatus === "in_progress" ? "in_progress" : "completed");
          setPubStatus(
            p.status === "published" || p.status === "archived" ? p.status : "draft"
          );
          setProjectType(p.projectType || "");
          setShortDescription(p.shortDescription || "");
          setBriefText(p.briefText || "");
          setFullDescription(p.fullDescription || "");
          setClientName(p.clientName || "");
          setClientPermissionConfirmed(Boolean(p.clientPermissionConfirmed));
          setCountry(p.country || "");
          setPalette(p.palette || "");
          setCompletedAt(p.completedAt || "");
          setWhatIBuiltText(Array.isArray(p.whatIBuiltJson) ? p.whatIBuiltJson.join("\n") : "");
          setVerifiedOutcomesText(
            Array.isArray(p.verifiedOutcomesJson) ? p.verifiedOutcomesJson.join("\n") : ""
          );
          setLiveUrl(p.liveUrl || "");
          setDemoUrl(p.demoUrl || "");
          setCustomLinks(Array.isArray(p.customLinksJson) ? p.customLinksJson : []);
          setThumbnailMediaId(p.thumbnailMediaId || null);
          setThumbnailUrl(p.thumbnailUrl || null);
          setCoverMediaId(p.coverMediaId || null);
          setCoverUrl(p.coverUrl || null);
          setSeoTitle(p.seoTitle || "");
          setSeoDescription(p.seoDescription || "");
          setGallery(
            Array.isArray(p.gallery)
              ? p.gallery.map((g: GalleryItem) => ({
                  mediaId: g.mediaId,
                  url: g.url,
                  deviceType: g.deviceType || "desktop",
                  title: g.title || "",
                  caption: g.caption || "",
                  altText: g.altText || "",
                }))
              : []
          );
          setIsFeatured(Boolean(p.isFeatured));
          setShowOnHomepage(Boolean(p.showOnHomepage));
          setShowInLiveShowcase(Boolean(p.showInLiveShowcase));
          setIsVisible(Boolean(p.isVisible));
        })
        .finally(() => setLoading(false));
    }
  }, [projectId]);

  async function saveProject(
    overrideStatus?: "draft" | "published" | "archived",
    openPreviewAfter = false
  ) {
    if (!title.trim()) {
      setError("Please enter a project name first.");
      setStep(1);
      return;
    }

    const nextStatus = overrideStatus ?? pubStatus;

    if (
      nextStatus === "published" &&
      classification === "client_work" &&
      !clientPermissionConfirmed
    ) {
      setError(
        "Before publishing a Real Client Case Study, please confirm that you have the client's permission to showcase their project publicly."
      );
      setStep(1);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim() ? makeSlug(slug) : undefined,
        categoryId: categoryId || null,
        serviceCategory: serviceCategory || null,
        classification,
        lifecycleStatus,
        status: nextStatus,
        projectType: projectType.trim(),
        shortDescription: shortDescription.trim(),
        briefText: briefText.trim(),
        fullDescription: fullDescription.trim(),
        whatIBuiltJson: whatIBuiltText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        verifiedOutcomesJson: verifiedOutcomesText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        palette: palette.trim() || null,
        clientName: clientName.trim() || null,
        clientPermissionConfirmed,
        country: country.trim() || null,
        completedAt: completedAt || null,
        liveUrl: liveUrl.trim() || null,
        demoUrl: demoUrl.trim() || null,
        customLinksJson: customLinks.filter((l) => l.label.trim() && l.url.trim()),
        thumbnailMediaId,
        coverMediaId,
        galleryMediaIds: gallery.map((g) => ({
          mediaId: g.mediaId,
          deviceType: g.deviceType,
          title: g.title,
          caption: g.caption,
          altText: g.altText || title.trim(),
        })),
        seoTitle: seoTitle.trim() || null,
        seoDescription: seoDescription.trim() || null,
        isFeatured,
        showOnHomepage,
        showInLiveShowcase,
        isVisible: nextStatus === "archived" ? false : isVisible,
      };

      const targetId = savedId;
      const url = targetId ? `/api/admin/projects/${targetId}` : "/api/admin/projects";
      const method = targetId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save your project.");
        setSaving(false);
        return;
      }

      const persisted = data.item;
      if (persisted?.id) setSavedId(persisted.id);
      if (persisted?.slug) setSlug(persisted.slug);
      setPubStatus(nextStatus);

      if (openPreviewAfter && persisted?.slug) {
        setSaving(false);
        window.open(`/projects/${persisted.slug}?preview=1`, "_blank", "noopener,noreferrer");
        return;
      }

      router.push("/admin/projects");
      router.refresh();
    } catch {
      setError("Could not save your project right now. Please try again.");
      setSaving(false);
    }
  }

  function moveGallery(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= gallery.length) return;
    setGallery((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-neutral-400" />
      </div>
    );
  }

  const effectiveSlug = slug.trim() ? makeSlug(slug) : makeSlug(title);
  const previewCardImg = thumbnailUrl || coverUrl;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Projects
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">
            {savedId ? `Edit "${title || "Project"}"` : "Add a New Project"}
          </h1>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => saveProject(undefined, true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3.5 py-2 text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-800 self-start sm:self-auto"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Save &amp; Private Preview
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {STEPS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStep(s.id)}
            className={`rounded-xl px-3 py-2.5 text-xs font-semibold text-left border transition-colors ${
              step === s.id
                ? "bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-900 dark:border-white"
                : step > s.id
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900"
                  : "bg-white text-neutral-600 border-neutral-200 dark:bg-neutral-900 dark:text-neutral-400 dark:border-neutral-800"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 space-y-5">
        {step === 1 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Project Name *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Theo Tuk Tuk Tours"
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Industry Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2.5 text-sm"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">
                Portfolio Classification *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  {
                    id: "personal",
                    label: "Previous Work",
                    hint: "Live website, web app, or system built by your studio (not labeled as a case study)",
                  },
                  {
                    id: "client_work",
                    label: "Real Client Case Study",
                    hint: "Authentic commissioned client project (requires client permission)",
                  },
                  {
                    id: "design_concept",
                    label: "Design Concept",
                    hint: "Original illustrative showcase or interactive demo build",
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setClassification(opt.id as "client_work" | "design_concept" | "personal")}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      classification === opt.id
                        ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                        : "border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                    }`}
                  >
                    <p className="text-xs font-semibold">{opt.label}</p>
                    <p className={`text-[11px] mt-0.5 ${classification === opt.id ? "opacity-80" : "text-neutral-500"}`}>
                      {opt.hint}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {classification === "client_work" && (
              <label className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/30 p-3.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={clientPermissionConfirmed}
                  onChange={(e) => setClientPermissionConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded"
                />
                <span>
                  <strong>Client Showcase Permission Confirmed:</strong> I confirm the client has granted permission to display their business name, screenshots, and project summary publicly.
                </span>
              </label>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-950 p-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Delivery Lifecycle Stage</label>
                <select
                  value={lifecycleStatus}
                  onChange={(e) => setLifecycleStatus(e.target.value as "in_progress" | "completed")}
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-xs font-medium"
                >
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
                <p className="mt-1 text-[11px] text-neutral-500">Completing a build does not auto-publish it.</p>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Publication Status</label>
                <select
                  value={pubStatus}
                  onChange={(e) => setPubStatus(e.target.value as "draft" | "published" | "archived")}
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-xs font-medium"
                >
                  <option value="draft">Draft (Private)</option>
                  <option value="published">Published (Live)</option>
                  <option value="archived">Archived (Hidden)</option>
                </select>
                <p className="mt-1 text-[11px] text-neutral-500">Only Published projects appear publicly.</p>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Service Pillar</label>
                <select
                  value={serviceCategory}
                  onChange={(e) =>
                    setServiceCategory(e.target.value as "" | "website_development" | "business_software" | "creative_services")
                  }
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-xs font-medium"
                >
                  <option value="website_development">Website Development</option>
                  <option value="business_software">Business Software Solutions</option>
                  <option value="creative_services">Creative Services</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Project Type Label</label>
                <input
                  type="text"
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  placeholder="e.g. Tourism Website"
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Client / Business Name</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Country / Market</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. Sri Lanka"
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Short Summary</label>
              <textarea
                rows={2}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="One or two clear sentences displayed on portfolio cards..."
                className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">The Brief (optional)</label>
                <textarea
                  rows={3}
                  value={briefText}
                  onChange={(e) => setBriefText(e.target.value)}
                  placeholder="What business need did this project address?"
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Detailed Overview (optional)</label>
                <textarea
                  rows={3}
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                  placeholder="Detailed walkthrough of the layout and workflow..."
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Key Features Built (one per line)</label>
                <textarea
                  rows={3}
                  value={whatIBuiltText}
                  onChange={(e) => setWhatIBuiltText(e.target.value)}
                  placeholder={"Mobile-first service menu\nStructured enquiry form"}
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Verified Delivery Notes (one per line)</label>
                <textarea
                  rows={3}
                  value={verifiedOutcomesText}
                  onChange={(e) => setVerifiedOutcomesText(e.target.value)}
                  placeholder={"Factual delivery notes only (no invented metrics)"}
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h2 className="text-sm font-semibold mb-1">Card Thumbnail Image</h2>
                <p className="text-xs text-neutral-500 mb-3">Shown on homepage &amp; category cards (falls back to Cover if blank).</p>
                <div className="h-36 w-full rounded-2xl border border-neutral-200 dark:border-neutral-700 overflow-hidden bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center mb-3">
                  {thumbnailUrl ? (
                    <img src={thumbnailUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <ImageIcon className="h-8 w-8 text-neutral-400" />
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setPickerMode("thumbnail")}
                    className="rounded-xl bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
                  >
                    {thumbnailUrl ? "Change Thumbnail" : "Upload / Choose Thumbnail"}
                  </button>
                  {thumbnailUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setThumbnailMediaId(null);
                        setThumbnailUrl(null);
                      }}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-semibold mb-1">Main Cover Image</h2>
                <p className="text-xs text-neutral-500 mb-3">Displayed prominently at the top of the project detail page.</p>
                <div className="h-36 w-full rounded-2xl border border-neutral-200 dark:border-neutral-700 overflow-hidden bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center mb-3">
                  {coverUrl ? (
                    <img src={coverUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <ImageIcon className="h-8 w-8 text-neutral-400" />
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setPickerMode("cover")}
                    className="rounded-xl bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
                  >
                    {coverUrl ? "Change Cover" : "Upload / Choose Cover"}
                  </button>
                  {coverUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setCoverMediaId(null);
                        setCoverUrl(null);
                      }}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-sm font-semibold">Project Gallery Screenshots</h2>
                  <p className="text-xs text-neutral-500">Add desktop, mobile, or gallery views with titles and captions.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPickerMode("gallery")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 px-3 py-1.5 text-xs font-medium hover:bg-neutral-50 dark:hover:bg-neutral-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Gallery Image
                </button>
              </div>

              {gallery.length === 0 ? (
                <div className="rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 p-8 text-center text-xs text-neutral-500">
                  No gallery screenshots added yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {gallery.map((g, i) => (
                    <div key={`${g.mediaId}-${i}`} className="flex flex-col sm:flex-row gap-3 rounded-xl border border-neutral-200 dark:border-neutral-800 p-3">
                      <img src={g.url} alt={g.altText} className="h-20 w-32 rounded-lg object-cover bg-neutral-100 shrink-0" />
                      <div className="flex-1 space-y-2 min-w-0">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={g.title}
                            onChange={(e) => setGallery((prev) => prev.map((item, idx) => (idx === i ? { ...item, title: e.target.value } : item)))}
                            placeholder="Screen title"
                            className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            value={g.altText}
                            onChange={(e) => setGallery((prev) => prev.map((item, idx) => (idx === i ? { ...item, altText: e.target.value } : item)))}
                            placeholder="Accessible alt text"
                            className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <input
                          type="text"
                          value={g.caption}
                          onChange={(e) => setGallery((prev) => prev.map((item, idx) => (idx === i ? { ...item, caption: e.target.value } : item)))}
                          placeholder="Short caption"
                          className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-2.5 py-1.5 text-xs"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <select
                            value={g.deviceType}
                            onChange={(e) =>
                              setGallery((prev) =>
                                prev.map((item, idx) =>
                                  idx === i ? { ...item, deviceType: e.target.value as "desktop" | "mobile" | "gallery" } : item
                                )
                              )
                            }
                            className="rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-2 py-1 text-[11px]"
                          >
                            <option value="desktop">Desktop view</option>
                            <option value="mobile">Mobile view</option>
                            <option value="gallery">Gallery photo</option>
                          </select>
                          <div className="flex items-center gap-1">
                            <button type="button" disabled={i === 0} onClick={() => moveGallery(i, -1)} aria-label="Move up" className="p-1 text-neutral-500 hover:text-neutral-900 disabled:opacity-30">
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button type="button" disabled={i === gallery.length - 1} onClick={() => moveGallery(i, 1)} aria-label="Move down" className="p-1 text-neutral-500 hover:text-neutral-900 disabled:opacity-30">
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button type="button" onClick={() => setGallery((prev) => prev.filter((_, idx) => idx !== i))} className="text-red-500 hover:text-red-700 p-1">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Live Website URL</label>
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://clientdomain.com"
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Interactive Demo URL</label>
                <input
                  type="url"
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  placeholder="https://demo.example.com"
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Completion Date (optional)</label>
                <input
                  type="date"
                  value={completedAt}
                  onChange={(e) => setCompletedAt(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Color Palette / Style Notes</label>
                <input
                  type="text"
                  value={palette}
                  onChange={(e) => setPalette(e.target.value)}
                  placeholder="e.g. Warm Ivory · Espresso · Soft Sage"
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-4">
              <h2 className="text-sm font-semibold">SEO &amp; URL Settings</h2>
              <div>
                <label className="block text-xs font-medium mb-1">URL Slug</label>
                <div className="flex items-center rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3 py-2 text-sm">
                  <span className="text-neutral-400 text-xs mr-1">/projects/</span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(makeSlug(e.target.value))}
                    placeholder={effectiveSlug || "auto-generated-from-title"}
                    className="w-full bg-transparent focus:outline-none text-sm"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium">SEO Title (optional)</label>
                  <span className="text-[11px] text-neutral-500">{seoTitle.length}/120</span>
                </div>
                <input
                  type="text"
                  maxLength={120}
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder={`${title || "Project Title"} | JaniduDev Studio`}
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium">SEO Meta Description (optional)</label>
                  <span className="text-[11px] text-neutral-500">{seoDescription.length}/300</span>
                </div>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder={shortDescription || "Concise summary for search engines (recommended 120 to 160 characters)"}
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Extra Custom Links (optional)</label>
                <button
                  type="button"
                  onClick={() => setCustomLinks((prev) => [...prev, { label: "", url: "" }])}
                  className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Link
                </button>
              </div>
              {customLinks.map((lnk, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={lnk.label}
                    onChange={(e) => setCustomLinks((prev) => prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)))}
                    placeholder="Button text"
                    className="w-1/3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3 py-2 text-xs"
                  />
                  <input
                    type="url"
                    value={lnk.url}
                    onChange={(e) => setCustomLinks((prev) => prev.map((item, i) => (i === idx ? { ...item, url: e.target.value } : item)))}
                    placeholder="https://..."
                    className="flex-1 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3 py-2 text-xs"
                  />
                  <button type="button" onClick={() => setCustomLinks((prev) => prev.filter((_, i) => i !== idx))} className="p-2 text-red-500 hover:bg-red-50 rounded-xl">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 flex flex-col sm:flex-row gap-4 bg-neutral-50/70 dark:bg-neutral-950">
              <div className="h-32 w-48 rounded-xl overflow-hidden bg-neutral-200 dark:bg-neutral-800 shrink-0 flex items-center justify-center">
                {previewCardImg ? (
                  <img src={previewCardImg} alt="" className="h-full w-full object-cover" />
                ) : (
                  <ImageIcon className="h-6 w-6 text-neutral-400" />
                )}
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-block rounded-full bg-neutral-200 dark:bg-neutral-800 px-2.5 py-0.5 text-[11px] font-medium">
                    {classification === "client_work" ? "Client Case Study" : "Design Concept"}
                  </span>
                  <span className="inline-block rounded-full bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200 px-2.5 py-0.5 text-[11px] font-medium">
                    {lifecycleStatus === "in_progress" ? "In Progress" : "Completed"}
                  </span>
                  <span className="inline-block rounded-full bg-neutral-900 text-white px-2.5 py-0.5 text-[11px] font-medium capitalize">
                    {pubStatus}
                  </span>
                </div>
                <h3 className="text-lg font-semibold">{title || "Untitled Project"}</h3>
                <p className="text-xs text-neutral-500">/projects/{effectiveSlug || "auto-slug"}</p>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  {shortDescription || "No short summary added yet."}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Homepage &amp; Placement Controls</h3>
              <label className="flex items-center gap-3 text-sm cursor-pointer">
                <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="h-4 w-4 rounded" />
                <span><strong>Featured Work:</strong> highlight near the top of the portfolio section</span>
              </label>
              <label className="flex items-center gap-3 text-sm cursor-pointer">
                <input type="checkbox" checked={showOnHomepage} onChange={(e) => setShowOnHomepage(e.target.checked)} className="h-4 w-4 rounded" />
                <span><strong>Show on Homepage</strong></span>
              </label>
              <label className="flex items-center gap-3 text-sm cursor-pointer">
                <input type="checkbox" checked={showInLiveShowcase} onChange={(e) => setShowInLiveShowcase(e.target.checked)} className="h-4 w-4 rounded" />
                <span><strong>Interactive Live Preview:</strong> include in desktop live website showcase (requires Live or Demo URL)</span>
              </label>
              <label className="flex items-center gap-3 text-sm cursor-pointer">
                <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} className="h-4 w-4 rounded" />
                <span><strong>Visible when Published</strong></span>
              </label>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-800">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 px-4 py-2 text-sm font-medium disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-5 py-2 text-sm font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
            >
              Next Step
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => saveProject("draft")}
                className="rounded-xl border border-neutral-200 dark:border-neutral-700 px-4 py-2 text-sm font-medium hover:bg-neutral-50 dark:hover:bg-neutral-800"
              >
                Save as Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveProject("archived")}
                className="rounded-xl border border-amber-200 dark:border-amber-900/60 px-4 py-2 text-sm font-medium text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30"
              >
                Archive
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveProject("published")}
                className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-5 py-2 text-sm font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 disabled:opacity-60"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                Publish to Website
              </button>
            </div>
          )}
        </div>
      </div>

      <MediaPickerModal
        open={pickerMode !== null}
        onClose={() => setPickerMode(null)}
        folder="projects"
        title={
          pickerMode === "thumbnail"
            ? "Choose Project Thumbnail"
            : pickerMode === "cover"
              ? "Choose Project Cover Image"
              : "Add Gallery Screenshot"
        }
        onSelect={(asset) => {
          if (pickerMode === "thumbnail") {
            setThumbnailMediaId(asset.id);
            setThumbnailUrl(asset.url);
          } else if (pickerMode === "cover") {
            setCoverMediaId(asset.id);
            setCoverUrl(asset.url);
          } else {
            setGallery((prev) => [
              ...prev,
              {
                mediaId: asset.id,
                url: asset.url,
                deviceType: "desktop",
                title: "",
                caption: "",
                altText: asset.altText || title,
              },
            ]);
          }
        }}
      />
    </div>
  );
}
