"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Download,
  FilePlus2,
  Search,
  Settings,
} from "lucide-react";
import {
  INVOICE_REGION_LIST,
  type InvoiceRegionCode,
  type InvoiceStage,
  type InvoiceStatus,
} from "@/config/invoice-regions";
import {
  formatInvoiceDateDisplay,
  formatMinorCurrency,
  getStageLabel,
} from "@/lib/invoices/calculations";

export interface InvoiceListRow {
  id: string;
  number: string;
  clientId: string;
  clientName: string;
  clientBusinessName: string | null;
  region: InvoiceRegionCode;
  currency: string;
  status: InvoiceStatus;
  stage: InvoiceStage;
  projectName: string;
  issueDate: string;
  dueDate: string;
  paidAt: string | null;
  totalMinor: number;
  amountDueMinor: number;
  isSample: boolean;
  overdue: boolean;
}

const STATUS_TABS = ["ALL", "DRAFT", "SENT", "OVERDUE", "PAID", "VOID"] as const;

export function InvoicesListClient({
  initialInvoices,
  nextNumberPreview,
}: {
  initialInvoices: InvoiceListRow[];
  nextNumberPreview: string;
}) {
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_TABS)[number]>("ALL");
  const [regionFilter, setRegionFilter] = useState<"ALL" | InvoiceRegionCode>("ALL");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialInvoices.filter((row) => {
      if (statusFilter === "OVERDUE") {
        if (!row.overdue) return false;
      } else if (statusFilter !== "ALL" && row.status !== statusFilter) {
        return false;
      }
      if (regionFilter !== "ALL" && row.region !== regionFilter) {
        return false;
      }
      if (q) {
        const hay = [
          row.number,
          row.clientName,
          row.clientBusinessName || "",
          row.projectName,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialInvoices, statusFilter, regionFilter, query]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Invoices &amp; Receipts
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Branded A4 invoices &amp; paid receipts for LK, US, UK, and AU clients.
            Next number: <strong className="text-neutral-800 dark:text-neutral-200">{nextNumberPreview}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/settings#invoicing"
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
          >
            <Settings className="h-3.5 w-3.5" />
            Invoicing Settings
          </Link>
          <Link
            href="/admin/invoices/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e40af]"
          >
            <FilePlus2 className="h-4 w-4" />
            New Invoice
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab
                  ? "bg-[#0A1A3F] text-white"
                  : "border border-neutral-200 text-neutral-600 hover:border-neutral-400 dark:border-neutral-700 dark:text-neutral-300"
              }`}
            >
              {tab === "ALL" ? "All" : tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value as "ALL" | InvoiceRegionCode)}
            className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
          >
            <option value="ALL">All regions</option>
            {INVOICE_REGION_LIST.map((r) => (
              <option key={r.code} value={r.code}>
                {r.label} ({r.currency})
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search client or JD-2026..."
              className="w-56 rounded-xl border border-neutral-200 bg-white py-2 pl-8 pr-3 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-neutral-500">
            No invoices match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950">
                  <th className="px-4 py-3">Number</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Region</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Amount Due</th>
                  <th className="px-4 py-3">Due / Paid</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {filtered.map((inv) => (
                  <tr
                    key={inv.id}
                    className="hover:bg-neutral-50/70 dark:hover:bg-neutral-800/40"
                  >
                    <td className="px-4 py-3 font-bold text-[#0B1733] dark:text-white">
                      <Link
                        href={`/admin/invoices/${inv.id}`}
                        className="hover:text-[#1D4ED8] hover:underline"
                      >
                        {inv.number}
                      </Link>
                      {inv.isSample && (
                        <span className="ml-1.5 rounded border border-neutral-300 px-1.5 py-0.5 text-[10px] font-medium text-neutral-500">
                          Sample
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-neutral-900 dark:text-white">
                        {inv.clientBusinessName || inv.clientName}
                      </div>
                      {inv.clientBusinessName && (
                        <div className="text-[11px] text-neutral-500">
                          {inv.clientName}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-neutral-700 dark:text-neutral-200">
                      {inv.projectName}
                    </td>
                    <td className="px-4 py-3 font-semibold text-neutral-600 dark:text-neutral-300">
                      {inv.region} · {inv.currency}
                    </td>
                    <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">
                      {getStageLabel(inv.stage)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={
                            inv.status === "PAID"
                              ? "rounded-md bg-[#1D4ED8] px-2 py-0.5 text-[11px] font-bold text-white"
                              : inv.status === "SENT"
                              ? "rounded-md border border-[#1D4ED8] px-2 py-0.5 text-[11px] font-bold text-[#1D4ED8]"
                              : inv.status === "VOID"
                              ? "rounded-md border border-neutral-400 px-2 py-0.5 text-[11px] font-bold text-neutral-500"
                              : "rounded-md border border-neutral-300 px-2 py-0.5 text-[11px] font-semibold text-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
                          }
                        >
                          {inv.status}
                        </span>
                        {inv.overdue && (
                          <span className="rounded-md border border-[#1D4ED8] px-2 py-0.5 text-[11px] font-bold text-[#1D4ED8]">
                            Overdue
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[#0B1733] dark:text-white">
                      {formatMinorCurrency(inv.amountDueMinor, inv.region)}
                    </td>
                    <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">
                      {inv.status === "PAID" && inv.paidAt
                        ? `Paid ${formatInvoiceDateDisplay(inv.paidAt, inv.region)}`
                        : formatInvoiceDateDisplay(inv.dueDate, inv.region)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/invoices/${inv.id}`}
                          className="font-semibold text-[#1D4ED8] hover:underline"
                        >
                          Open
                        </Link>
                        <a
                          href={`/api/admin/invoices/${inv.id}/pdf`}
                          className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2 py-1 text-[11px] font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200"
                          title="Download PDF"
                        >
                          <Download className="h-3 w-3" />
                          PDF
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}