"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Star,
  Copy,
  Trash2,
  RotateCcw,
  Pencil,
  ExternalLink,
  Loader2,
  Image as ImageIcon,
  Eye,
  EyeOff,
  Archive,
  ArrowUp,
  ArrowDown,
  GripVertical,
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { getAdminCache, setAdminCache } from "@/lib/admin/client-cache";

interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  categoryId: string | null;
  categoryName: string;
  serviceCategory: string | null;
  classification: string;
  lifecycleStatus: "in_progress" | "completed";
  thumbnailUrl: string | null;
  coverUrl: string | null;
  status: "draft" | "published" | "archived";
  isVisible: boolean;
  isFeatured: boolean;
  displayOrder: number;
  deletedAt: string | null;
}

const CLASS_LABELS: Record<string, string> = {
  client_work: "Client Case Study",
  design_concept: "Design Concept",
  demo: "Live Demo",
  personal: "Previous Work",
};

const PUB_BADGE: Record<string, string> = {
  published: "bg-emerald-600/95 text-white",
  draft: "bg-neutral-900/85 text-white",
  archived: "bg-amber-700/90 text-white",
};

function SortableProjectCard({
  project,
  index,
  total,
  canReorder,
  tab,
  onMove,
  onToggleFeatured,
  onQuickAction,
  onDuplicate,
  onTrash,
  onRestore,
  onPermanentDelete,
}: {
  project: ProjectItem;
  index: number;
  total: number;
  canReorder: boolean;
  tab: string;
  onMove: (idx: number, dir: -1 | 1) => void;
  onToggleFeatured: (p: ProjectItem) => void;
  onQuickAction: (p: ProjectItem, action: "publish" | "unpublish" | "archive") => void;
  onDuplicate: (p: ProjectItem) => void;
  onTrash: (p: ProjectItem) => void;
  onRestore: (p: ProjectItem) => void;
  onPermanentDelete: (p: ProjectItem) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: project.id,
    disabled: !canReorder,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  const previewImg = project.thumbnailUrl || project.coverUrl;
  const previewHref =
    project.status === "published" && project.isVisible
      ? `/projects/${project.slug}`
      : `/projects/${project.slug}?preview=1`;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden flex flex-col"
    >
      <div className="aspect-[16/10] bg-neutral-100 dark:bg-neutral-950 relative overflow-hidden flex items-center justify-center">
        {previewImg ? (
          <img src={previewImg} alt={project.title} className="h-full w-full object-cover" />
        ) : (
          <ImageIcon className="h-8 w-8 text-neutral-400" />
        )}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm ${
              PUB_BADGE[project.status] || "bg-neutral-900/80 text-white"
            }`}
          >
            {project.status === "published"
              ? "Published"
              : project.status === "archived"
                ? "Archived"
                : "Draft"}
          </span>
          <span className="rounded-full bg-white/95 text-neutral-900 px-2.5 py-0.5 text-[11px] font-medium shadow-xs">
            {CLASS_LABELS[project.classification] || "Design Concept"}
          </span>
          <span className="rounded-full bg-blue-950/80 text-white px-2 py-0.5 text-[10px] font-medium">
            {project.lifecycleStatus === "in_progress" ? "In Progress" : "Completed"}
          </span>
        </div>

        {canReorder && (
          <button
            type="button"
            {...attributes}
            {...listeners}
            title="Drag to reorder"
            className="absolute top-2.5 right-2.5 rounded-lg bg-white/90 text-neutral-700 p-1.5 shadow-xs hover:bg-white cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h2 className="font-semibold text-base truncate">{project.title}</h2>
          <p className="text-xs text-neutral-500 mt-0.5 truncate">
            {project.categoryName} · /projects/{project.slug}
          </p>
        </div>

        {tab !== "trashed" ? (
          <div className="space-y-2.5 pt-2 border-t border-neutral-100 dark:border-neutral-800">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1">
                {project.status === "published" ? (
                  <button
                    type="button"
                    onClick={() => onQuickAction(project, "unpublish")}
                    className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 dark:border-neutral-700 px-2 py-1 text-[11px] font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                    title="Move back to Draft (hide from public)"
                  >
                    <EyeOff className="h-3 w-3" />
                    Unpublish
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onQuickAction(project, "publish")}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                    title="Publish to public website"
                  >
                    <Eye className="h-3 w-3" />
                    Publish
                  </button>
                )}
                {project.status !== "archived" && (
                  <button
                    type="button"
                    onClick={() => onQuickAction(project, "archive")}
                    title="Archive project (hides from public)"
                    className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-amber-700 dark:hover:bg-neutral-800"
                  >
                    <Archive className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {canReorder && (
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMove(index, -1)}
                    aria-label="Move project up"
                    className="rounded p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-30 dark:hover:bg-neutral-800"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === total - 1}
                    onClick={() => onMove(index, 1)}
                    aria-label="Move project down"
                    className="rounded p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-30 dark:hover:bg-neutral-800"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onToggleFeatured(project)}
                  title={project.isFeatured ? "Remove from Featured" : "Mark as Featured"}
                  className={`rounded-lg p-1.5 transition-colors ${
                    project.isFeatured
                      ? "text-amber-500 bg-amber-50 dark:bg-amber-950/40"
                      : "text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  }`}
                >
                  <Star className={`h-4 w-4 ${project.isFeatured ? "fill-amber-500" : ""}`} />
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicate(project)}
                  title="Duplicate project as Draft"
                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <a
                  href={previewHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={project.status === "published" ? "View live page" : "Admin preview (private)"}
                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>

              <div className="flex items-center gap-1.5">
                <Link
                  href={`/admin/projects/${project.id}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 dark:border-neutral-700 px-2.5 py-1.5 text-xs font-medium hover:bg-neutral-50 dark:hover:bg-neutral-800"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => onTrash(project)}
                  title="Move to Trash"
                  className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => onRestore(project)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-neutral-900 px-3 py-2 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore (Draft)
            </button>
            <button
              type="button"
              onClick={() => onPermanentDelete(project)}
              className="inline-flex items-center justify-center rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/60"
              title="Permanently delete"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminProjectsPage() {
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [tab, setTab] = useState<"all" | "published" | "draft" | "archived" | "trashed">("all");
  const [classFilter, setClassFilter] = useState<"all" | "case_study" | "previous_work" | "design_concept">("all");
  const [lifecycleFilter, setLifecycleFilter] = useState<"all" | "in_progress" | "completed">("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  async function load(showTrashed = tab === "trashed", background = false) {
    const cacheKey = `projects:${showTrashed ? "trashed" : "active"}`;
    const cached = getAdminCache<ProjectItem[]>(cacheKey);
    if (cached && !background) {
      setItems(cached);
      setLoading(false);
    } else if (!background) {
      setLoading(true);
    }
    try {
      const res = await fetch(`/api/admin/projects?trashed=${showTrashed}`);
      const data = await res.json();
      const fresh: ProjectItem[] = data.items || [];
      setItems(fresh);
      setAdminCache(cacheKey, fresh);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    const showTrashed = tab === "trashed";
    const cacheKey = `projects:${showTrashed ? "trashed" : "active"}`;
    fetch(`/api/admin/projects?trashed=${showTrashed}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const fresh: ProjectItem[] = data.items || [];
        setItems(fresh);
        setAdminCache(cacheKey, fresh);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tab]);

  async function persistOrder(reordered: ProjectItem[]) {
    setItems(reordered);
    setAdminCache("projects:active", reordered);
    await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reorderIds: reordered.map((p) => p.id) }),
    });
    setNotice("Updated project display order.");
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((x) => x.id === active.id);
    const newIndex = items.findIndex((x) => x.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const next = arrayMove(items, oldIndex, newIndex);
    persistOrder(next);
  }

  function moveOrder(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = arrayMove(items, index, target);
    persistOrder(next);
  }

  async function toggleFeatured(p: ProjectItem) {
    const res = await fetch(`/api/admin/projects/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: !p.isFeatured }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((x) => (x.id === p.id ? { ...x, isFeatured: !x.isFeatured } : x))
      );
    }
  }

  async function quickAction(p: ProjectItem, action: "publish" | "unpublish" | "archive") {
    const res = await fetch(`/api/admin/projects/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      const data = await res.json();
      setItems((prev) =>
        prev.map((x) =>
          x.id === p.id
            ? {
                ...x,
                status: data.item?.status ?? x.status,
                isVisible: data.item?.isVisible ?? x.isVisible,
                isFeatured: data.item?.isFeatured ?? x.isFeatured,
              }
            : x
        )
      );
      setNotice(
        action === "publish"
          ? `Published "${p.title}" to your live website.`
          : action === "unpublish"
            ? `Moved "${p.title}" to Draft (hidden from public).`
            : `Archived "${p.title}" (hidden from public).`
      );
    }
  }

  async function duplicateProject(p: ProjectItem) {
    const res = await fetch(`/api/admin/projects/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "duplicate" }),
    });
    if (res.ok) {
      setNotice(`Created a Draft copy of "${p.title}".`);
      load(false, true);
    }
  }

  async function trashProject(p: ProjectItem) {
    if (!confirm(`Move "${p.title}" to Trash? It will be hidden from the public website and can be restored later.`)) return;
    const res = await fetch(`/api/admin/projects/${p.id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== p.id));
      setNotice(`Moved "${p.title}" to Trash.`);
    }
  }

  async function restoreProject(p: ProjectItem) {
    const res = await fetch(`/api/admin/projects/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "restore" }),
    });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== p.id));
      setNotice(`Restored "${p.title}" as a Draft.`);
    }
  }

  async function permanentDeleteProject(p: ProjectItem) {
    if (!confirm(`Permanently delete "${p.title}"? This action cannot be undone.`)) return;
    const res = await fetch(`/api/admin/projects/${p.id}?permanent=true`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== p.id));
      setNotice(`Permanently deleted "${p.title}".`);
    }
  }

  const filtered = items.filter((p) => {
    if (tab !== "all" && tab !== "trashed" && p.status !== tab) return false;
    if (classFilter === "case_study" && p.classification !== "client_work") return false;
    if (classFilter === "previous_work" && p.classification !== "personal") return false;
    if (classFilter === "design_concept" && (p.classification === "client_work" || p.classification === "personal")) return false;
    if (lifecycleFilter !== "all" && p.lifecycleStatus !== lifecycleFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q)
    );
  });

  const canReorder =
    tab === "all" &&
    classFilter === "all" &&
    lifecycleFilter === "all" &&
    !search.trim();

  const publishedCount = tab !== "trashed" ? items.filter((i) => i.status === "published").length : 0;
  const draftCount = tab !== "trashed" ? items.filter((i) => i.status === "draft").length : 0;
  const archivedCount = tab !== "trashed" ? items.filter((i) => i.status === "archived").length : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Portfolio Projects</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Single source of truth for your public portfolio. Only <strong>Published</strong> projects appear on the website.
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </Link>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {/* Publication status tabs + search */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all", label: `All Active (${tab === "trashed" ? "…" : items.length})` },
            { id: "published", label: `Published (${publishedCount})` },
            { id: "draft", label: `Draft (${draftCount})` },
            { id: "archived", label: `Archived (${archivedCount})` },
            { id: "trashed", label: "Trash" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                tab === t.id
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value as typeof classFilter)}
            aria-label="Filter by project classification"
            className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2 text-xs font-medium"
          >
            <option value="all">All Types</option>
            <option value="case_study">Real Client Case Studies</option>
            <option value="previous_work">Previous Work</option>
            <option value="design_concept">Design Concepts</option>
          </select>

          <select
            value={lifecycleFilter}
            onChange={(e) => setLifecycleFilter(e.target.value as typeof lifecycleFilter)}
            aria-label="Filter by lifecycle status"
            className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2 text-xs font-medium"
          >
            <option value="all">All Stages</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <div className="relative flex-1 sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, category, slug..."
              className="w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 pl-9 pr-3 py-2 text-xs"
            />
          </div>
        </div>
      </div>

      {canReorder && filtered.length > 1 && (
        <p className="text-xs text-neutral-500">
          Tip: Drag the grip handle or use the arrows on any card to change the order projects appear on your public website.
        </p>
      )}

      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-neutral-400" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 p-12 text-center space-y-2">
          <p className="text-sm font-medium">
            {tab === "trashed" ? "Trash is empty" : "No projects match this view"}
          </p>
          {tab !== "trashed" && (
            <p className="text-xs text-neutral-500">
              Click &ldquo;Add Project&rdquo; above to create a Real Client Case Study or Design Concept.
            </p>
          )}
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={filtered.map((p) => p.id)} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((p, idx) => (
                <SortableProjectCard
                  key={p.id}
                  project={p}
                  index={idx}
                  total={filtered.length}
                  canReorder={canReorder}
                  tab={tab}
                  onMove={moveOrder}
                  onToggleFeatured={toggleFeatured}
                  onQuickAction={quickAction}
                  onDuplicate={duplicateProject}
                  onTrash={trashProject}
                  onRestore={restoreProject}
                  onPermanentDelete={permanentDeleteProject}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}

