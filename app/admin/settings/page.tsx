"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ShieldCheck, Save, LogOut, Loader2, Laptop, Globe, Plus, Trash2, Snowflake } from "lucide-react";
import {
  DEFAULT_REGIONAL_PRICING,
  MARKET_LIST,
  PACKAGE_DEFINITIONS,
  type MarketCode,
  type PackageTierKey,
  type RegionalPricingConfig,
} from "@/lib/regional-pricing";
import { InvoicingSettingsCard } from "@/components/invoices/invoicing-settings-card";

interface SettingsData {
  siteName: string;
  siteTagline: string;
  publicEmail: string;
  publicWhatsapp: string;
  locationText: string;
  linkedinUrl: string;
  otherSocialsJson: Array<{ label: string; url: string }>;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  snowfallThemeEnabled: boolean;
  notifyNewEnquiry: boolean;
  notifyNewReview: boolean;
  notifySecurityAlerts: boolean;
  regionalPricingJson: RegionalPricingConfig;
  legalMetaJson: { effectiveDate?: string; policyVersion?: string } | null;
}

interface DeviceSession {
  id: string;
  createdAt: string;
  ipAddress: string | null;
  userAgent: string | null;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [userInfo, setUserInfo] = useState<{
    name: string;
    email: string;
    twoFactorEnabled: boolean;
  } | null>(null);
  const [devices, setDevices] = useState<DeviceSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [togglingSnowfall, setTogglingSnowfall] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings");
      const data = await res.json();
      if (data.settings) {
        setSettings({
          ...data.settings,
          otherSocialsJson: Array.isArray(data.settings.otherSocialsJson)
            ? data.settings.otherSocialsJson
            : [],
          regionalPricingJson: data.settings.regionalPricingJson || DEFAULT_REGIONAL_PRICING,
          legalMetaJson: data.settings.legalMetaJson || {
            effectiveDate: "Pending legal review",
            policyVersion: "2026-12-19-draft-v1",
          },
        });
      }
      setUserInfo(data.user);
      setDevices(data.devices || []);
      setCurrentSessionId(data.currentSessionId || "");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data.settings) {
          setSettings({
            ...data.settings,
            otherSocialsJson: Array.isArray(data.settings.otherSocialsJson)
              ? data.settings.otherSocialsJson
              : [],
            regionalPricingJson: data.settings.regionalPricingJson || DEFAULT_REGIONAL_PRICING,
            legalMetaJson: data.settings.legalMetaJson || {
              effectiveDate: "Pending legal review",
              policyVersion: "2026-12-19-draft-v1",
            },
          });
        }
        setUserInfo(data.user);
        setDevices(data.devices || []);
        setCurrentSessionId(data.currentSessionId || "");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function updatePrice(tier: PackageTierKey, market: MarketCode, rawValue: string) {
    if (!settings) return;
    const cleaned = rawValue.replace(/[^0-9]/g, "");
    const nextVal = cleaned ? Number(cleaned) : null;
    setSettings({
      ...settings,
      regionalPricingJson: {
        ...settings.regionalPricingJson,
        packages: {
          ...settings.regionalPricingJson.packages,
          [tier]: {
            ...settings.regionalPricingJson.packages[tier],
            [market]: nextVal,
          },
        },
      },
    });
  }

  async function handleToggleSnowfall() {
    if (!settings || togglingSnowfall) return;
    const nextVal = !settings.snowfallThemeEnabled;
    setTogglingSnowfall(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ snowfallThemeEnabled: nextVal }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSettings((prev) =>
          prev ? { ...prev, snowfallThemeEnabled: nextVal } : prev
        );
        setNotice(
          nextVal
            ? "Snowfall theme turned ON across your public website."
            : "Snowfall theme turned OFF — standard website theme restored."
        );
      } else {
        setError(data.error || "Could not update Snowfall theme toggle.");
      }
    } finally {
      setTogglingSnowfall(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setNotice("Saved website settings and regional pricing.");
      } else {
        setError(data.error || "Could not save settings.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function signOutOthers() {
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "sign_out_other_devices" }),
    });
    if (res.ok) {
      setNotice("Signed out all other devices.");
      await load();
    }
  }

  if (loading || !settings) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-neutral-400" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings &amp; Regional Pricing</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Manage your studio details, verified social links, fixed regional market prices, legal metadata, and security.
        </p>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Seasonal Snowfall Theme Toggle */}
        <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-xl bg-[#0b1a33] p-2.5 text-white">
              <Snowflake className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Seasonal Snowfall Theme</h2>
              <p className="text-xs text-neutral-500 mt-0.5 max-w-xl">
                Applies the deep navy winter gradient (#0b1a33 → #1d3557 → #2a4a73), holiday red CTA highlights (#e63946), falling snow crystals, and visitor ❄ button across your public pages. Turn this off anytime to return to your standard light theme.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.snowfallThemeEnabled}
            disabled={togglingSnowfall}
            onClick={handleToggleSnowfall}
            className={`inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
              settings.snowfallThemeEnabled
                ? "bg-[#0b1a33] text-white hover:bg-[#1d3557]"
                : "bg-neutral-200 text-neutral-800 hover:bg-neutral-300 dark:bg-neutral-800 dark:text-neutral-200"
            }`}
          >
            {togglingSnowfall ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  settings.snowfallThemeEnabled ? "bg-[#e63946]" : "bg-neutral-400"
                }`}
              />
            )}
            {settings.snowfallThemeEnabled ? "Snowfall Theme: ON (Click to turn off)" : "Snowfall Theme: OFF (Click to turn on)"}
          </button>
        </div>

        {/* Website & Business Details */}
        <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 space-y-5">
          <h2 className="text-base font-semibold border-b border-neutral-100 dark:border-neutral-800 pb-3">
            Website &amp; Business Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Public Brand Name</label>
              <input
                type="text"
                value={settings.siteName}
                onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Location</label>
              <input
                type="text"
                value={settings.locationText}
                onChange={(e) => setSettings({ ...settings, locationText: e.target.value })}
                className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Public Contact Email</label>
              <input
                type="email"
                value={settings.publicEmail}
                onChange={(e) => setSettings({ ...settings, publicEmail: e.target.value })}
                className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">WhatsApp Number</label>
              <input
                type="text"
                value={settings.publicWhatsapp}
                onChange={(e) => setSettings({ ...settings, publicWhatsapp: e.target.value })}
                className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">LinkedIn Profile URL (verified)</label>
            <input
              type="url"
              value={settings.linkedinUrl}
              onChange={(e) => setSettings({ ...settings, linkedinUrl: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2 text-sm"
            />
          </div>

          {/* Verified Additional Social Profiles (Instagram, TikTok, etc.) */}
          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Additional Verified Social Links</h3>
                <p className="text-xs text-neutral-500">
                  Add Instagram or TikTok only once you have verified the live profile URL.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    otherSocialsJson: [...settings.otherSocialsJson, { label: "Instagram", url: "" }],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 dark:border-neutral-700 px-2.5 py-1 text-xs font-medium hover:bg-neutral-50"
              >
                <Plus className="h-3.5 w-3.5" /> Add Social
              </button>
            </div>
            {settings.otherSocialsJson.map((soc, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  value={soc.label}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      otherSocialsJson: settings.otherSocialsJson.map((item, i) =>
                        i === idx ? { ...item, label: e.target.value } : item
                      ),
                    })
                  }
                  placeholder="Instagram / TikTok"
                  className="w-36 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3 py-2 text-xs"
                />
                <input
                  type="url"
                  value={soc.url}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      otherSocialsJson: settings.otherSocialsJson.map((item, i) =>
                        i === idx ? { ...item, url: e.target.value } : item
                      ),
                    })
                  }
                  placeholder="https://instagram.com/..."
                  className="flex-1 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      otherSocialsJson: settings.otherSocialsJson.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 text-red-500 hover:bg-red-50 rounded-xl"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-3">
            <h3 className="text-sm font-semibold">Email Notifications</h3>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifyNewEnquiry}
                onChange={(e) => setSettings({ ...settings, notifyNewEnquiry: e.target.checked })}
                className="h-4 w-4 rounded"
              />
              Email me when a new customer enquiry arrives
            </label>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifyNewReview}
                onChange={(e) => setSettings({ ...settings, notifyNewReview: e.target.checked })}
                className="h-4 w-4 rounded"
              />
              Email me when a new customer review is waiting for approval
            </label>
          </div>
        </div>

        {/* Regional Pricing Manager (Fixed Market Prices, Zero Currency Conversion) */}
        <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-neutral-100 dark:border-neutral-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-blue-600" />
                <h2 className="text-base font-semibold">Regional Pricing Manager (Public Display Only)</h2>
              </div>
              <p className="text-xs text-neutral-500 mt-1">
                Enter your own fixed amounts per market. Currencies are NEVER converted automatically. Leave any cell blank to display &ldquo;Request a quote&rdquo; for that market.
              </p>
            </div>
            <Link
              href="/pricing"
              target="_blank"
              className="text-xs font-semibold text-blue-600 hover:underline shrink-0"
            >
              View /pricing →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                  <th className="py-2.5 pr-4 font-semibold">Package</th>
                  {MARKET_LIST.map((m) => (
                    <th key={m.code} className="py-2.5 px-2 font-semibold">
                      {m.name} ({m.currency})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {PACKAGE_DEFINITIONS.map((pkg) => (
                  <tr key={pkg.key}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-sm">{pkg.name}</p>
                      <p className="text-[11px] text-neutral-500">{pkg.includedRevisions}</p>
                    </td>
                    {MARKET_LIST.map((m) => {
                      const val = settings.regionalPricingJson.packages[pkg.key]?.[m.code];
                      return (
                        <td key={m.code} className="py-3 px-2">
                          {pkg.alwaysCustomQuote ? (
                            <span className="text-[11px] text-neutral-400 italic">Custom quote</span>
                          ) : (
                            <div className="flex items-center rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-2.5 py-1.5">
                              <span className="text-[10px] font-semibold text-neutral-400 mr-1.5">
                                {m.currency}
                              </span>
                              <input
                                type="text"
                                inputMode="numeric"
                                value={val ?? ""}
                                onChange={(e) => updatePrice(pkg.key, m.code, e.target.value)}
                                placeholder="Quote"
                                className="w-20 bg-transparent text-xs focus:outline-none"
                              />
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-100 dark:border-neutral-800">
            <div>
              <label className="block text-xs font-medium mb-1">Hosting &amp; Domain Disclosure Note</label>
              <textarea
                rows={2}
                value={settings.regionalPricingJson.hostingNote || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    regionalPricingJson: {
                      ...settings.regionalPricingJson,
                      hostingNote: e.target.value,
                    },
                  })
                }
                className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Policy Version Tag (recorded on enquiries)</label>
              <input
                type="text"
                value={settings.legalMetaJson?.policyVersion || "2026-12-19-draft-v1"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    legalMetaJson: {
                      ...(settings.legalMetaJson || {}),
                      policyVersion: e.target.value,
                    },
                  })
                }
                className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save All Settings &amp; Pricing
            </button>
          </div>
        </div>
      </form>

      {/* Invoicing & Receipts Configuration */}
      <InvoicingSettingsCard />

      {/* Account Security & Signed-in Devices */}
      <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-semibold">Account Security</h2>
          </div>
          {userInfo && <span className="text-xs text-neutral-500">{userInfo.email}</span>}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 p-4">
          <div>
            <p className="text-sm font-semibold">Two-Step Verification</p>
            <p className="text-xs text-neutral-500">
              {userInfo?.twoFactorEnabled
                ? "Protected — your account requires a 6-digit code on new devices."
                : "Not turned on yet. Add an authenticator app for extra safety."}
            </p>
          </div>
          <Link
            href="/admin/setup-2fa"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-neutral-900 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
          >
            {userInfo?.twoFactorEnabled ? "Manage 2FA" : "Turn On"}
          </Link>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Signed-In Devices ({devices.length})</h3>
            {devices.length > 1 && (
              <button
                type="button"
                onClick={signOutOthers}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out other devices
              </button>
            )}
          </div>
          <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {devices.map((d) => (
              <li key={d.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Laptop className="h-4 w-4 text-neutral-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium truncate">
                      {d.id === currentSessionId ? "This device (Current)" : "Signed-in browser"}
                    </p>
                    <p className="text-neutral-500 truncate">
                      Signed in{" "}
                      {new Date(d.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

