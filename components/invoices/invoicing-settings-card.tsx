"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileText, Loader2, Save } from "lucide-react";
import {
  INVOICE_REGION_LIST,
  type InvoiceRegionCode,
} from "@/config/invoice-regions";
import type { InvoiceSettingsData } from "@/lib/invoices/settings";

type SettingsPayload = InvoiceSettingsData & { nextNumberPreview: string };

export function InvoicingSettingsCard() {
  const [settings, setSettings] = useState<SettingsPayload | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/invoices/settings");
        if (!res.ok) return;
        const data = await res.json();
        if (active && data.settings) {
          setSettings(data.settings as SettingsPayload);
        }
      } catch {
        // handled silently on load
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setErrorMsg(null);
    setSavedBanner(false);
    try {
      const res = await fetch("/api/admin/invoices/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentDetailsByRegion: settings.paymentDetailsByRegion,
          defaultNotes: settings.defaultNotes,
          defaultDueDays: settings.defaultDueDays,
          fromWhatsapp: settings.fromWhatsapp,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to save invoicing settings.");
        return;
      }
      setSettings(data.settings);
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3500);
    } finally {
      setSaving(false);
    }
  }

  function updateRegionPay(region: InvoiceRegionCode, val: string) {
    setSettings((prev) =>
      prev
        ? {
            ...prev,
            paymentDetailsByRegion: {
              ...prev.paymentDetailsByRegion,
              [region]: val,
            },
          }
        : prev
    );
  }

  return (
    <section
      id="invoicing"
      className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-5 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <FileText className="h-5 w-5 text-[#1D4ED8]" />
          <div>
            <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
              Invoicing &amp; Payment Details
            </h2>
            <p className="text-xs text-neutral-500">
              Bank &amp; payout instructions per region, default notes, due days,
              and invoice WhatsApp line.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {settings?.nextNumberPreview && (
            <span className="rounded-lg border border-neutral-200 px-3 py-1 text-xs font-semibold text-neutral-700 dark:border-neutral-700 dark:text-neutral-200">
              Next number: {settings.nextNumberPreview}
            </span>
          )}
          <Link
            href="/admin/invoices"
            className="text-xs font-semibold text-[#1D4ED8] hover:underline"
          >
            Open Invoices →
          </Link>
        </div>
      </div>

      {!settings ? (
        <div className="flex items-center gap-2 py-4 text-xs text-neutral-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading invoicing configuration...
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          {errorMsg && (
            <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
              {errorMsg}
            </div>
          )}
          {savedBanner && (
            <div className="flex items-center gap-2 rounded-xl border border-[#1D4ED8] px-3 py-2 text-xs font-semibold text-[#1D4ED8]">
              <CheckCircle2 className="h-4 w-4" />
              Saved invoicing payment details &amp; defaults.
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {INVOICE_REGION_LIST.map((r) => (
              <div key={r.code}>
                <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                  {r.label} ({r.currency}) Payment Details
                </label>
                <textarea
                  rows={5}
                  value={settings.paymentDetailsByRegion[r.code]}
                  onChange={(e) => updateRegionPay(r.code, e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                Default Due Days (from Issue Date)
              </label>
              <input
                type="number"
                min={0}
                max={90}
                value={settings.defaultDueDays}
                onChange={(e) =>
                  setSettings((prev) =>
                    prev
                      ? { ...prev, defaultDueDays: Math.max(0, Number(e.target.value) || 0) }
                      : prev
                  )
                }
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                Invoice &quot;From&quot; WhatsApp
              </label>
              <input
                type="text"
                value={settings.fromWhatsapp}
                onChange={(e) =>
                  setSettings((prev) =>
                    prev ? { ...prev, fromWhatsapp: e.target.value } : prev
                  )
                }
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
              Default Invoice Notes
            </label>
            <textarea
              rows={3}
              value={settings.defaultNotes}
              onChange={(e) =>
                setSettings((prev) =>
                  prev ? { ...prev, defaultNotes: e.target.value } : prev
                )
              }
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1A3F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B1733] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Save Invoicing Settings
            </button>
          </div>
        </form>
      )}
    </section>
  );
}