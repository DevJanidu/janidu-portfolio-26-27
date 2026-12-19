"use client";

import { Loader2, X } from "lucide-react";
import type { InvoiceRegionCode } from "@/config/invoice-regions";
import { formatMinorCurrency } from "@/lib/invoices/calculations";

export function MarkPaidModal({
  open,
  amountDueMinor,
  region,
  paidAt,
  paymentMethod,
  busy,
  onPaidAtChange,
  onPaymentMethodChange,
  onConfirm,
  onClose,
}: {
  open: boolean;
  amountDueMinor: number;
  region: InvoiceRegionCode;
  paidAt: string;
  paymentMethod: string;
  busy: boolean;
  onPaidAtChange: (v: string) => void;
  onPaymentMethodChange: (v: string) => void;
  onConfirm: () => void;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0B1733]">
            Mark as Paid &amp; Issue Receipt
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="text-xs text-[#475569]">
          Marking this invoice paid switches the document title to{" "}
          <strong>Receipt</strong>, adds the <strong>PAID</strong> stamp, and
          records {formatMinorCurrency(amountDueMinor, region)}.
        </p>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1733]">
              Paid date
            </label>
            <input
              type="date"
              value={paidAt}
              onChange={(e) => onPaidAtChange(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-[#0B1733]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1733]">
              Payment method
            </label>
            <input
              type="text"
              value={paymentMethod}
              onChange={(e) => onPaymentMethodChange(e.target.value)}
              placeholder="Bank transfer / Wise / Payoneer / Cash"
              className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-[#0B1733]"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-700"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Confirm Payment
          </button>
        </div>
      </div>
    </div>
  );
}

export function EmailInvoiceModal({
  open,
  loading,
  sending,
  to,
  subject,
  body,
  onToChange,
  onSubjectChange,
  onBodyChange,
  onSend,
  onClose,
}: {
  open: boolean;
  loading: boolean;
  sending: boolean;
  to: string;
  subject: string;
  body: string;
  onToChange: (v: string) => void;
  onSubjectChange: (v: string) => void;
  onBodyChange: (v: string) => void;
  onSend: () => void;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0B1733]">
            Preview &amp; Send Email
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-8 text-xs text-neutral-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Preparing email &amp; PDF preview...
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0B1733]">
                Recipient email *
              </label>
              <input
                type="email"
                value={to}
                onChange={(e) => onToChange(e.target.value)}
                placeholder="client@example.com"
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-[#0B1733]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0B1733]">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => onSubjectChange(e.target.value)}
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-[#0B1733]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0B1733]">
                Message body (PDF attached automatically)
              </label>
              <textarea
                rows={8}
                value={body}
                onChange={(e) => onBodyChange(e.target.value)}
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-xs text-[#1F2A44]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={sending || !to.trim()}
                onClick={onSend}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
              >
                {sending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Send Email with PDF
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function VoidInvoiceModal({
  open,
  invoiceNumber,
  reason,
  busy,
  onReasonChange,
  onConfirm,
  onClose,
}: {
  open: boolean;
  invoiceNumber?: string;
  reason: string;
  busy: boolean;
  onReasonChange: (v: string) => void;
  onConfirm: () => void;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0B1733]">
            Void Invoice {invoiceNumber}?
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="text-xs text-[#475569]">
          Voided invoices keep their sequential number and show a VOID stamp.
          They are never deleted from your ledger.
        </p>
        <input
          type="text"
          placeholder="Optional reason (recorded in activity log)"
          value={reason}
          onChange={(e) => onReasonChange(e.target.value)}
          className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-[#0B1733]"
        />
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-700"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1A3F] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Confirm Void
          </button>
        </div>
      </div>
    </div>
  );
}