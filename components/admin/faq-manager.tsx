"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Pencil, ArrowUp, ArrowDown, Eye, EyeOff, Loader2, Save, X } from "lucide-react";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  displayOrder: number;
  isVisible: boolean;
}

export function FaqManager() {
  const [items, setItems] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<FaqItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [category, setCategory] = useState("general");
  const [isVisible, setIsVisible] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/faqs");
      const data = await res.json();
      setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/faqs")
      .then((res) => res.json())
      .then((data) => {
        if (active) setItems(data.items || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function openNew() {
    setEditing(null);
    setQuestion("");
    setAnswer("");
    setCategory("general");
    setIsVisible(true);
    setModalOpen(true);
  }

  function openEdit(item: FaqItem) {
    setEditing(item);
    setQuestion(item.question);
    setAnswer(item.answer);
    setCategory(item.category || "general");
    setIsVisible(item.isVisible);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/faqs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editing ? { id: editing.id } : {}),
          question,
          answer,
          category,
          isVisible,
        }),
      });
      if (res.ok) {
        setModalOpen(false);
        setNotice(editing ? "FAQ updated on website." : "New FAQ added to website.");
        await load();
      }
    } finally {
      setSaving(false);
    }
  }

  async function moveOrder(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setItems(copy);
    await fetch("/api/admin/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reorderIds: copy.map((x) => x.id) }),
    });
  }

  async function toggleVisible(item: FaqItem) {
    await fetch("/api/admin/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        question: item.question,
        answer: item.answer,
        category: item.category,
        isVisible: !item.isVisible,
      }),
    });
    setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, isVisible: !x.isVisible } : x)));
  }

  async function remove(item: FaqItem) {
    if (!confirm("Delete this FAQ?")) return;
    const res = await fetch(`/api/admin/faqs?id=${encodeURIComponent(item.id)}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      setNotice("FAQ deleted.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Frequently Asked Questions (FAQs)</h2>
          <p className="text-xs text-neutral-500">
            Add, edit, reorder, or hide FAQ items shown on your homepage and pricing page. If empty, verified studio default FAQs are shown.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 self-start"
        >
          <Plus className="h-3.5 w-3.5" />
          Add FAQ
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="py-10 flex justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-neutral-400" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 p-8 text-center">
          <p className="text-sm font-medium">Using default studio FAQs</p>
          <p className="text-xs text-neutral-500 mt-1">
            Add custom FAQ entries here to override or manage FAQs directly from your dashboard.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="flex flex-col gap-0.5 pt-0.5">
                  <button type="button" disabled={idx === 0} onClick={() => moveOrder(idx, -1)} className="p-0.5 text-neutral-400 hover:text-neutral-900 disabled:opacity-30">
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" disabled={idx === items.length - 1} onClick={() => moveOrder(idx, 1)} className="p-0.5 text-neutral-400 hover:text-neutral-900 disabled:opacity-30">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{item.question}</p>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 line-clamp-2">{item.answer}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" onClick={() => toggleVisible(item)} className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800" title={item.isVisible ? "Hide" : "Show"}>
                  {item.isVisible ? <Eye className="h-4 w-4 text-emerald-600" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <button type="button" onClick={() => openEdit(item)} className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                  <Pencil className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => remove(item)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">{editing ? "Edit FAQ" : "Add FAQ"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 rounded-lg text-neutral-500 hover:bg-neutral-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Question *</label>
                <input
                  type="text"
                  required
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Answer *</label>
                <textarea
                  rows={4}
                  required
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3 py-2 text-xs"
                >
                  <option value="general">General</option>
                  <option value="pricing">Pricing &amp; Payments</option>
                  <option value="process">Process &amp; Revisions</option>
                  <option value="ownership">Ownership &amp; Hosting</option>
                </select>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} className="h-4 w-4 rounded" />
                  Visible on website
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-medium">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900">
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  Save FAQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

