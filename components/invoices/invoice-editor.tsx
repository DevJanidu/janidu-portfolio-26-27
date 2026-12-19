"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Ban,
  CheckCircle2,
  Download,
  ExternalLink,
  FilePlus2,
  Loader2,
  Mail,
  Plus,
  Receipt,
  Save,
  Send,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import {
  getPresetsForRegion,
  INVOICE_REGION_LIST,
  INVOICE_REGIONS,
  type InvoicePackagePreset,
  type InvoiceRegionCode,
  type InvoiceStage,
} from "@/config/invoice-regions";
import { InvoiceA4Preview } from "@/components/invoices/invoice-a4-preview";
import {
  EmailInvoiceModal,
  MarkPaidModal,
  VoidInvoiceModal,
} from "@/components/invoices/invoice-editor-modals";
import {
  addDaysYmd,
  applyRegionSwitchToItems,
  computeInvoiceTotals,
  formatInvoiceDateDisplay,
  formatMinorCurrency,
  getStageLabel,
  isInvoiceOverdue,
  majorInputToMinor,
  minorToMajorString,
  todayInColombo,
  type InvoiceLineItemInput,
} from "@/lib/invoices/calculations";
import type { InvoiceSettingsData } from "@/lib/invoices/settings";
import type {
  InvoiceClientInfo,
  InvoiceDocumentData,
} from "@/lib/invoices/types";

interface EditableLineItem {
  localId: string;
  name: string;
  details: string;
  qtyInput: string;
  rateInput: string;
}

interface InvoiceEditorProps {
  mode: "create" | "edit";
  initialInvoice?: InvoiceDocumentData;
  initialClients: InvoiceClientInfo[];
  settings: InvoiceSettingsData & { nextNumberPreview: string };
  packagePresets?: InvoicePackagePreset[];
}

function makeLocalId() {
  return Math.random().toString(36).slice(2, 10);
}

function createBlankEditorState(
  settings: InvoiceSettingsData & { nextNumberPreview: string },
  initialClients: InvoiceClientInfo[],
  presets: InvoicePackagePreset[]
) {
  const issueDate = todayInColombo();
  const dueDate = addDaysYmd(issueDate, settings.defaultDueDays);
  const defaultRegion: InvoiceRegionCode = "LK";
  const regionPresets = getPresetsForRegion(defaultRegion, presets);
  const preferred = regionPresets.find((p) => p.id === 'business_website') || regionPresets[0];
  return {
    number: settings.nextNumberPreview,
    clientId: initialClients[0]?.id || "",
    region: defaultRegion,
    stage: "DEPOSIT" as InvoiceStage,
    issueDate,
    dueDate,
    paymentDetails: settings.paymentDetailsByRegion[defaultRegion] || "",
    notes: settings.defaultNotes,
    items: [
      preferred
        ? {
            localId: makeLocalId(),
            name: preferred.name,
            details: preferred.details,
            qtyInput: "1",
            rateInput: minorToMajorString(preferred.rateMinor) || '0',
          }
        : {
            localId: makeLocalId(),
            name: "",
            details: "",
            qtyInput: "1",
            rateInput: "0",
          },
    ] satisfies EditableLineItem[],
  };
}

export function InvoiceEditor({
  mode,
  initialInvoice,
  initialClients,
  settings,
  packagePresets = [],
}: InvoiceEditorProps) {
  const router = useRouter();
  const [clients, setClients] = useState<InvoiceClientInfo[]>(initialClients);
  const [savedInvoice, setSavedInvoice] = useState<InvoiceDocumentData | null>(
    initialInvoice || null
  );

  const initialBlank = useMemo(
    () => (initialInvoice ? null : createBlankEditorState(settings, initialClients, packagePresets)),
    [initialInvoice, settings, initialClients, packagePresets]
  );

  const [number, setNumber] = useState(
    initialInvoice?.number || initialBlank?.number || settings.nextNumberPreview
  );
  const [clientId, setClientId] = useState(
    initialInvoice?.client.id || initialBlank?.clientId || ""
  );
  const [region, setRegion] = useState<InvoiceRegionCode>(
    initialInvoice?.region || initialBlank?.region || "LK"
  );
  const [stage, setStage] = useState<InvoiceStage>(
    initialInvoice?.stage || initialBlank?.stage || "DEPOSIT"
  );
  const [proposalRef, setProposalRef] = useState(initialInvoice?.proposalRef || "");
  const [projectName, setProjectName] = useState(initialInvoice?.projectName || "");
  const [issueDate, setIssueDate] = useState(
    initialInvoice?.issueDate || initialBlank?.issueDate || todayInColombo()
  );
  const [dueDate, setDueDate] = useState(
    initialInvoice?.dueDate ||
      initialBlank?.dueDate ||
      addDaysYmd(todayInColombo(), settings.defaultDueDays)
  );
  const [dueEditedManually, setDueEditedManually] = useState(mode === "edit");
  const [discountInput, setDiscountInput] = useState(
    initialInvoice ? minorToMajorString(initialInvoice.discountMinor) : ""
  );
  const [taxInput, setTaxInput] = useState(
    initialInvoice ? String(initialInvoice.taxPercent || 0) : "0"
  );
  const [paymentDetails, setPaymentDetails] = useState(
    initialInvoice?.paymentDetails ||
      initialBlank?.paymentDetails ||
      settings.paymentDetailsByRegion.LK
  );
  const [notes, setNotes] = useState(
    initialInvoice?.notes ?? initialBlank?.notes ?? settings.defaultNotes
  );
  const [items, setItems] = useState<EditableLineItem[]>(() => {
    if (initialInvoice) {
      return initialInvoice.items.map((it) => ({
        localId: it.id || makeLocalId(),
        name: it.name,
        details: it.details,
        qtyInput: String(it.qty),
        rateInput: minorToMajorString(it.rateMinor) || "0",
      }));
    }
    return initialBlank?.items || [];
  });

  const [regionWarning, setRegionWarning] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [showNewClient, setShowNewClient] = useState(false);
  const [ncName, setNcName] = useState("");
  const [ncBusiness, setNcBusiness] = useState("");
  const [ncEmail, setNcEmail] = useState("");
  const [ncAddress, setNcAddress] = useState("");
  const [ncSaving, setNcSaving] = useState(false);
  const [ncError, setNcError] = useState<string | null>(null);

  const [showPaidModal, setShowPaidModal] = useState(false);
  const [paidAtInput, setPaidAtInput] = useState(() => todayInColombo());
  const [paymentMethodInput, setPaymentMethodInput] = useState("Bank transfer");

  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailTo, setEmailTo] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);

  const [showVoidModal, setShowVoidModal] = useState(false);
  const [voidReason, setVoidReason] = useState("");

  const currentStatus = savedInvoice?.status || "DRAFT";
  const isDraft = currentStatus === "DRAFT";
  const isSaved = Boolean(savedInvoice?.id);
  const isOverdue = savedInvoice
    ? isInvoiceOverdue({ status: savedInvoice.status, dueDate: savedInvoice.dueDate })
    : false;

  const selectedClient = useMemo(
    () => clients.find((c) => c.id === clientId) || null,
    [clients, clientId]
  );

  const parsedItems: InvoiceLineItemInput[] = useMemo(
    () =>
      items.map((it, idx) => ({
        id: it.localId,
        position: idx,
        name: it.name,
        details: it.details,
        qty: Math.max(0, Number(it.qtyInput) || 0),
        rateMinor: majorInputToMinor(it.rateInput),
      })),
    [items]
  );

  const discountMinor = majorInputToMinor(discountInput);
  const taxPercent = Math.min(100, Math.max(0, Number(taxInput) || 0));

  const totals = useMemo(
    () =>
      computeInvoiceTotals({
        items: parsedItems,
        discountMinor,
        taxPercent,
        stage,
        parentDepositMinor: savedInvoice?.depositReceivedMinor || undefined,
      }),
    [parsedItems, discountMinor, taxPercent, stage, savedInvoice?.depositReceivedMinor]
  );

  const liveDocumentData: InvoiceDocumentData = useMemo(
    () => ({
      id: savedInvoice?.id,
      number: number.trim() || settings.nextNumberPreview,
      region,
      currency: INVOICE_REGIONS[region].currency,
      status: currentStatus,
      stage,
      parentInvoiceId: savedInvoice?.parentInvoiceId || null,
      parentInvoiceNumber: savedInvoice?.parentInvoiceNumber || null,
      proposalRef: proposalRef.trim() || null,
      projectName: projectName.trim() || "Website project",
      issueDate,
      dueDate,
      paidAt: savedInvoice?.paidAt || null,
      paymentMethod: savedInvoice?.paymentMethod || null,
      paymentDetails,
      discountMinor: totals.discountMinor,
      taxPercent: totals.taxPercent,
      notes,
      fromWhatsapp: settings.fromWhatsapp,
      isSample: savedInvoice?.isSample || false,
      client: selectedClient
        ? {
            id: selectedClient.id,
            name: selectedClient.name,
            businessName: selectedClient.businessName,
            email: selectedClient.email,
            address: selectedClient.address,
          }
        : savedInvoice?.client || {
            name: "Select a client",
            businessName: null,
            email: null,
            address: null,
          },
      items: totals.items,
      subtotalMinor: totals.subtotalMinor,
      taxMinor: totals.taxMinor,
      totalMinor: totals.totalMinor,
      depositReceivedMinor: totals.depositReceivedMinor,
      amountDueMinor: totals.amountDueMinor,
    }),
    [
      savedInvoice,
      number,
      settings,
      region,
      currentStatus,
      stage,
      proposalRef,
      projectName,
      issueDate,
      dueDate,
      paymentDetails,
      totals,
      notes,
      selectedClient,
    ]
  );

  const presets = getPresetsForRegion(region, packagePresets);

  function showSuccess(msg: string) {
    setErrorMsg(null);
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 4500);
  }

  function handleRegionChange(nextRegion: InvoiceRegionCode) {
    if (!isDraft || nextRegion === region) return;
    const switched = applyRegionSwitchToItems(parsedItems, region, nextRegion, packagePresets);
    setItems(
      items.map((it, i) => ({
        ...it,
        rateInput:
          switched.items[i] && switched.items[i].rateMinor > 0
            ? minorToMajorString(switched.items[i].rateMinor)
            : switched.items[i]?.rateMinor === 0
            ? "0"
            : it.rateInput,
      }))
    );
    setRegion(nextRegion);
    setPaymentDetails(settings.paymentDetailsByRegion[nextRegion] || "");

    const warnings: string[] = [];
    if (switched.hasCustomItems) {
      warnings.push(
        `Switched currency to ${INVOICE_REGIONS[nextRegion].currency}. Check your rates — custom items kept their previous numbers.`
      );
    }
    if (switched.clearedPresetCount > 0) {
      warnings.push(
        `Package presets for ${INVOICE_REGIONS[nextRegion].label} are not configured yet; matched preset rates were reset to 0.`
      );
    }
    setRegionWarning(warnings.length > 0 ? warnings.join(" ") : null);
  }

  function handleIssueDateChange(nextIssue: string) {
    setIssueDate(nextIssue);
    if (!dueEditedManually && /^\d{4}-\d{2}-\d{2}$/.test(nextIssue)) {
      setDueDate(addDaysYmd(nextIssue, settings.defaultDueDays));
    }
  }

  function addPresetItem(preset: (typeof presets)[number]) {
    if (!isDraft) return;
    setItems((prev) => [
      ...prev,
      {
        localId: makeLocalId(),
        name: preset.name,
        details: preset.details,
        qtyInput: "1",
        rateInput: minorToMajorString(preset.rateMinor),
      },
    ]);
  }

  function addCustomItem() {
    if (!isDraft) return;
    setItems((prev) => [
      ...prev,
      { localId: makeLocalId(), name: "", details: "", qtyInput: "1", rateInput: "0" },
    ]);
  }

  function moveItem(index: number, delta: -1 | 1) {
    if (!isDraft) return;
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [picked] = next.splice(index, 1);
    next.splice(target, 0, picked);
    setItems(next);
  }

  function removeItem(index: number) {
    if (!isDraft || items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function validateForm(): string | null {
    if (!clientId) return "Please select or add a client.";
    if (!projectName.trim()) return "Please enter a project name.";
    if (!issueDate) return "Issue date is required.";
    if (!dueDate || dueDate < issueDate) return "Due date cannot be before issue date.";
    if (items.length === 0) return "Add at least one line item.";
    for (const it of parsedItems) {
      if (!it.name.trim()) return "Every line item must have a description title.";
      if (!(it.qty > 0)) return "Each line item quantity must be greater than 0.";
      if (it.rateMinor < 0) return "Line item rates cannot be negative.";
    }
    const subtotalCheck = parsedItems.reduce(
      (s, it) => s + Math.round(it.qty * it.rateMinor),
      0
    );
    if (discountMinor > subtotalCheck) return "Discount cannot exceed invoice subtotal.";
    if (taxPercent < 0 || taxPercent > 100) return "Tax percentage must be between 0 and 100.";
    return null;
  }

  async function saveDraft(): Promise<InvoiceDocumentData | null> {
    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      return null;
    }

    setErrorMsg(null);
    setBusyAction("save");
    try {
      const payload = {
        ...(isSaved ? {} : { number: number.trim() }),
        clientId,
        region,
        stage,
        proposalRef: proposalRef.trim() || null,
        projectName: projectName.trim(),
        issueDate,
        dueDate,
        discountMinor,
        taxPercent,
        notes,
        paymentDetailsSnapshot: paymentDetails,
        items: parsedItems.map((it) => ({
          name: it.name.trim(),
          details: it.details.trim(),
          qty: it.qty,
          rateMinor: it.rateMinor,
        })),
      };

      const res = await fetch(
        isSaved ? `/api/admin/invoices/${savedInvoice!.id}` : "/api/admin/invoices",
        {
          method: isSaved ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not save draft.");
        return null;
      }

      const nextDoc = data.invoice as InvoiceDocumentData;
      setSavedInvoice(nextDoc);
      setNumber(nextDoc.number);
      showSuccess(`Saved draft ${nextDoc.number}.`);
      if (mode === "create" && nextDoc.id) {
        router.replace(`/admin/invoices/${nextDoc.id}`);
      }
      return nextDoc;
    } catch {
      setErrorMsg("Network error while saving invoice.");
      return null;
    } finally {
      setBusyAction(null);
    }
  }

  async function handleDownloadPdf() {
    let targetId = savedInvoice?.id;
    if (isDraft) {
      const saved = await saveDraft();
      if (!saved?.id) return;
      targetId = saved.id;
    }
    if (!targetId) return;

    setBusyAction("pdf");
    try {
      window.location.assign(`/api/admin/invoices/${targetId}/pdf`);
      showSuccess("Downloading PDF...");
    } finally {
      setTimeout(() => setBusyAction(null), 900);
    }
  }

  async function patchAction(body: Record<string, unknown>, busyKey: string, successText: string) {
    let targetId = savedInvoice?.id;
    if (isDraft && body.action !== "void") {
      const saved = await saveDraft();
      if (!saved?.id) return null;
      targetId = saved.id;
    }
    if (!targetId) return null;

    setBusyAction(busyKey);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/invoices/${targetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.status === 409 && data.existingFinalId) {
        router.push(`/admin/invoices/${data.existingFinalId}`);
        return null;
      }
      if (!res.ok) {
        setErrorMsg(data.error || "Action failed.");
        return null;
      }
      setSavedInvoice(data.invoice);
      showSuccess(successText.replace("{number}", data.invoice.number));
      return data.invoice as InvoiceDocumentData;
    } finally {
      setBusyAction(null);
    }
  }

  async function openEmailModal() {
    let targetId = savedInvoice?.id;
    if (isDraft) {
      const saved = await saveDraft();
      if (!saved?.id) return;
      targetId = saved.id;
    }
    if (!targetId) return;

    setShowEmailModal(true);
    setEmailLoading(true);
    try {
      const res = await fetch(`/api/admin/invoices/${targetId}/email`);
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not prepare email preview.");
        setShowEmailModal(false);
        return;
      }
      setEmailTo(data.to || "");
      setEmailSubject(data.subject || "");
      setEmailBody(data.textBody || "");
    } finally {
      setEmailLoading(false);
    }
  }

  async function handleSendEmail() {
    if (!savedInvoice?.id) return;
    setBusyAction("email");
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/invoices/${savedInvoice.id}/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: emailTo, subject: emailSubject, textBody: emailBody }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not send invoice email.");
        return;
      }
      setSavedInvoice(data.invoice);
      setShowEmailModal(false);
      showSuccess(`Emailed ${data.invoice.number} with PDF attached to ${emailTo}.`);
    } finally {
      setBusyAction(null);
    }
  }

  async function handleCreateInlineClient(e: React.FormEvent) {
    e.preventDefault();
    if (!ncName.trim()) {
      setNcError("Client contact name is required.");
      return;
    }
    setNcSaving(true);
    setNcError(null);
    try {
      const res = await fetch("/api/admin/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: ncName.trim(),
          businessName: ncBusiness.trim() || null,
          email: ncEmail.trim() || null,
          address: ncAddress.trim() || null,
          country: INVOICE_REGIONS[region].countryName,
          status: "active",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNcError(data.error || "Could not create client.");
        return;
      }
      const created = data.item as InvoiceClientInfo;
      setClients((prev) => [created, ...prev]);
      setClientId(created.id);
      setNcName("");
      setNcBusiness("");
      setNcEmail("");
      setNcAddress("");
      setShowNewClient(false);
      showSuccess(`Added client "${created.name}".`);
    } catch {
      setNcError("Network error creating client.");
    } finally {
      setNcSaving(false);
    }
  }
  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white px-5 py-3.5 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/invoices"
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Invoices
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-bold text-neutral-900 dark:text-white">
                {savedInvoice
                  ? `${savedInvoice.status === "PAID" ? "Receipt" : "Invoice"} ${savedInvoice.number}`
                  : `New Invoice (${number})`}
              </h1>
              <span
                className={
                  currentStatus === "PAID"
                    ? "rounded-md bg-[#1D4ED8] px-2 py-0.5 text-[11px] font-bold text-white"
                    : currentStatus === "SENT"
                    ? "rounded-md border border-[#1D4ED8] px-2 py-0.5 text-[11px] font-bold text-[#1D4ED8]"
                    : currentStatus === "VOID"
                    ? "rounded-md border border-[#0B1733] px-2 py-0.5 text-[11px] font-bold text-[#0B1733] dark:border-neutral-500 dark:text-neutral-300"
                    : "rounded-md border border-neutral-300 px-2 py-0.5 text-[11px] font-semibold text-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
                }
              >
                {currentStatus}
              </span>
              {isOverdue && (
                <span className="rounded-md border border-[#1D4ED8] px-2 py-0.5 text-[11px] font-bold text-[#1D4ED8]">
                  Overdue
                </span>
              )}
              {savedInvoice?.isSample && (
                <span className="rounded-md border border-neutral-300 px-2 py-0.5 text-[11px] font-medium text-neutral-500">
                  Sample
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {isDraft
                ? "Draft mode — live preview updates as you type."
                : "Locked document — amounts and items are immutable after leaving Draft."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDraft && (
            <button
              type="button"
              onClick={saveDraft}
              disabled={busyAction !== null}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1A3F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B1733] disabled:opacity-60"
            >
              {busyAction === "save" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              {isSaved ? "Save Draft" : "Create Draft"}
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={busyAction !== null}
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
          >
            {busyAction === "pdf" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            Download PDF
          </button>

          {isDraft && (
            <button
              type="button"
              onClick={() =>
                patchAction({ action: "mark_sent" }, "sent", "Marked {number} as Sent.")
              }
              disabled={busyAction !== null}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white disabled:opacity-60"
            >
              {busyAction === "sent" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Mark as Sent
            </button>
          )}

          {currentStatus !== "VOID" && (
            <button
              type="button"
              onClick={openEmailModal}
              disabled={busyAction !== null}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
            >
              <Mail className="h-3.5 w-3.5" />
              Email to Client
            </button>
          )}

          {(currentStatus === "DRAFT" || currentStatus === "SENT") && (
            <button
              type="button"
              onClick={() => setShowPaidModal(true)}
              disabled={busyAction !== null}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Mark as Paid
            </button>
          )}

          {currentStatus === "PAID" && savedInvoice?.stage === "DEPOSIT" && (
            <button
              type="button"
              onClick={async () => {
                const created = await patchAction(
                  { action: "create_final" },
                  "final",
                  "Created final 50% invoice {number}."
                );
                if (created?.id) router.push(`/admin/invoices/${created.id}`);
              }}
              disabled={busyAction !== null}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60"
            >
              {busyAction === "final" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FilePlus2 className="h-3.5 w-3.5" />
              )}
              Create Final 50% Invoice
            </button>
          )}

          {isSaved && currentStatus !== "VOID" && (
            <button
              type="button"
              onClick={() => setShowVoidModal(true)}
              disabled={busyAction !== null}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 px-3 py-2 text-xs font-semibold text-neutral-700 hover:border-neutral-900 dark:border-neutral-700 dark:text-neutral-300"
            >
              <Ban className="h-3.5 w-3.5" />
              Void
            </button>
          )}
        </div>
      </div>

      {/* Feedback banners */}
      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {toastMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[#1D4ED8] bg-white px-4 py-2.5 text-xs font-semibold text-[#1D4ED8]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
      {regionWarning && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#1D4ED8] bg-white px-4 py-2.5 text-xs font-medium text-[#0B1733]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
            <span>{regionWarning}</span>
          </div>
          <button
            type="button"
            onClick={() => setRegionWarning(null)}
            className="text-neutral-400 hover:text-neutral-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Two-Column Editor + Live A4 Preview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[440px_1fr] xl:items-start">
        <div className="space-y-4">
          <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                Region &amp; Currency
              </label>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {INVOICE_REGION_LIST.map((r) => (
                  <button
                    key={r.code}
                    type="button"
                    disabled={!isDraft}
                    onClick={() => handleRegionChange(r.code)}
                    className={`rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                      region === r.code
                        ? "border-[#1D4ED8] bg-[#0A1A3F] font-semibold text-white"
                        : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                    }`}
                  >
                    <div className="font-bold">{r.code}</div>
                    <div className="text-[10px] opacity-80">{r.currency}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                  Invoice no.
                </label>
                <input
                  type="text"
                  value={number}
                  disabled={isSaved}
                  onChange={(e) => setNumber(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                />
                {!isSaved && (
                  <p className="mt-1 text-[10px] text-neutral-500">
                    Editable before first save only.
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                  Proposal ref (optional)
                </label>
                <input
                  type="text"
                  value={proposalRef}
                  disabled={!isDraft}
                  placeholder="PROP-2026-04"
                  onChange={(e) => setProposalRef(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                  Issue date *
                </label>
                <input
                  type="date"
                  value={issueDate}
                  disabled={!isDraft}
                  onChange={(e) => handleIssueDateChange(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                  Due date *
                </label>
                <input
                  type="date"
                  value={dueDate}
                  disabled={!isDraft}
                  onChange={(e) => {
                    setDueEditedManually(true);
                    setDueDate(e.target.value);
                  }}
                  className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                Payment stage
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(["DEPOSIT", "FINAL", "FULL"] as InvoiceStage[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    disabled={!isDraft}
                    onClick={() => setStage(st)}
                    className={`rounded-lg border px-2 py-2 text-[11px] font-semibold transition ${
                      stage === st
                        ? "border-[#1D4ED8] text-[#1D4ED8] ring-1 ring-[#1D4ED8]"
                        : "border-neutral-200 text-neutral-600 hover:border-neutral-400 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-300"
                    }`}
                  >
                    {st === "DEPOSIT"
                      ? "50% Deposit"
                      : st === "FINAL"
                      ? "Final 50%"
                      : "Full Payment"}
                  </button>
                ))}
              </div>
              {savedInvoice?.parentInvoiceId && (
                <Link
                  href={`/admin/invoices/${savedInvoice.parentInvoiceId}`}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  Linked deposit invoice: {savedInvoice.parentInvoiceNumber || "View"}
                </Link>
              )}
            </div>
          </div>

          {/* Client & Project */}
          <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                Client &amp; Project
              </label>
              {isDraft && (
                <button
                  type="button"
                  onClick={() => setShowNewClient((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  New client
                </button>
              )}
            </div>

            {showNewClient && isDraft && (
              <div className="space-y-2.5 rounded-xl border border-[#1D4ED8] bg-white p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0B1733]">Quick add client</span>
                  <button
                    type="button"
                    onClick={() => setShowNewClient(false)}
                    className="text-neutral-400 hover:text-neutral-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {ncError && <p className="text-xs font-medium text-red-600">{ncError}</p>}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Contact name *"
                    value={ncName}
                    onChange={(e) => setNcName(e.target.value)}
                    className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-900"
                  />
                  <input
                    type="text"
                    placeholder="Business name"
                    value={ncBusiness}
                    onChange={(e) => setNcBusiness(e.target.value)}
                    className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-900"
                  />
                </div>
                <input
                  type="email"
                  placeholder="Email address"
                  value={ncEmail}
                  onChange={(e) => setNcEmail(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-900"
                />
                <textarea
                  rows={2}
                  placeholder="Billing address (optional)"
                  value={ncAddress}
                  onChange={(e) => setNcAddress(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-900"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowNewClient(false)}
                    className="rounded-lg border border-neutral-200 px-2.5 py-1 text-xs font-semibold text-neutral-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={ncSaving}
                    onClick={handleCreateInlineClient}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1D4ED8] px-3 py-1 text-xs font-semibold text-white disabled:opacity-60"
                  >
                    {ncSaving && <Loader2 className="h-3 w-3 animate-spin" />}
                    Add &amp; Select
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                Client *
              </label>
              <select
                value={clientId}
                disabled={!isDraft}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              >
                <option value="">Select client...</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.businessName ? `${c.businessName} — ${c.name}` : c.name} ({c.country})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                Project name *
              </label>
              <input
                type="text"
                value={projectName}
                disabled={!isDraft}
                placeholder="Bloom Hair Studio Website"
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              />
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                Line Items
              </label>
              {isDraft && (
                <button
                  type="button"
                  onClick={addCustomItem}
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add custom item
                </button>
              )}
            </div>

            {isDraft && (
              <div>
                {presets.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {presets.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => addPresetItem(p)}
                        className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                      >
                        + {p.name} ({formatMinorCurrency(p.rateMinor, region)})
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-lg border border-neutral-200 px-3 py-2 text-xs text-neutral-500">
                    No package prices for this region yet. Add custom items.
                  </p>
                )}
              </div>
            )}

            <div className="space-y-3">
              {items.map((it, idx) => (
                <div
                  key={it.localId}
                  className="space-y-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-700"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-neutral-400">
                      Item #{idx + 1}
                    </span>
                    {isDraft && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveItem(idx, -1)}
                          disabled={idx === 0}
                          className="rounded p-1 text-neutral-500 hover:bg-neutral-100 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(idx, 1)}
                          disabled={idx === items.length - 1}
                          className="rounded p-1 text-neutral-500 hover:bg-neutral-100 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          disabled={items.length <= 1}
                          className="rounded p-1 text-neutral-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <input
                    type="text"
                    placeholder="Item name *"
                    value={it.name}
                    disabled={!isDraft}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((row, rIdx) =>
                          rIdx === idx ? { ...row, name: e.target.value } : row
                        )
                      )
                    }
                    className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-semibold text-neutral-900 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                  />
                  <textarea
                    rows={2}
                    placeholder="Scope / details underneath"
                    value={it.details}
                    disabled={!isDraft}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((row, rIdx) =>
                          rIdx === idx ? { ...row, details: e.target.value } : row
                        )
                      )
                    }
                    className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-700 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                  />

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="mb-0.5 block text-[10px] font-semibold text-neutral-500">
                        Qty
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0.01"
                        value={it.qtyInput}
                        disabled={!isDraft}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((row, rIdx) =>
                              rIdx === idx ? { ...row, qtyInput: e.target.value } : row
                            )
                          )
                        }
                        className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-900 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-0.5 block text-[10px] font-semibold text-neutral-500">
                        Rate ({INVOICE_REGIONS[region].currency})
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={it.rateInput}
                        disabled={!isDraft}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((row, rIdx) =>
                              rIdx === idx ? { ...row, rateInput: e.target.value } : row
                            )
                          )
                        }
                        className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-900 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-0.5 block text-[10px] font-semibold text-neutral-500">
                        Amount
                      </label>
                      <div className="flex h-[30px] items-center rounded-lg border border-neutral-100 bg-neutral-50 px-2.5 text-xs font-semibold text-neutral-800 dark:border-neutral-800 dark:bg-neutral-800/60 dark:text-neutral-200">
                        {formatMinorCurrency(totals.items[idx]?.amountMinor || 0, region)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Discount, Tax, Payment Details & Notes */}
          <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
              Adjustments &amp; Terms
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                  Discount ({INVOICE_REGIONS[region].currency})
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={discountInput}
                  disabled={!isDraft}
                  placeholder="0"
                  onChange={(e) => setDiscountInput(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                  Tax (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={taxInput}
                  disabled={!isDraft}
                  placeholder="0"
                  onChange={(e) => setTaxInput(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                Payment details (per-invoice snapshot)
              </label>
              <textarea
                rows={4}
                value={paymentDetails}
                disabled={!isDraft}
                onChange={(e) => setPaymentDetails(e.target.value)}
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-xs text-neutral-800 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                disabled={!isDraft}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-xs text-neutral-800 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
              />
            </div>
          </div>

          {savedInvoice?.activityLogs && savedInvoice.activityLogs.length > 0 && (
            <div className="space-y-2.5 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                <Receipt className="h-3.5 w-3.5" />
                Activity Log
              </div>
              <ul className="space-y-1.5 text-xs">
                {savedInvoice.activityLogs.map((log) => (
                  <li
                    key={log.id}
                    className="flex items-center justify-between border-b border-neutral-100 pb-1.5 last:border-b-0 dark:border-neutral-800"
                  >
                    <span className="font-medium capitalize text-neutral-800 dark:text-neutral-200">
                      {log.action}
                      {log.metaJson?.to ? ` -> ${String(log.metaJson.to)}` : ""}
                      {log.metaJson?.paymentMethod
                        ? ` (${String(log.metaJson.paymentMethod)})`
                        : ""}
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      {formatInvoiceDateDisplay(log.at, region)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN — LIVE A4 PREVIEW */}
        <div className="rounded-2xl border border-neutral-200 bg-neutral-100 p-4 sm:p-6 dark:border-neutral-800 dark:bg-neutral-950">
          <div className="mb-3 flex items-center justify-between text-xs text-neutral-500">
            <span>
              Live A4 Preview · {getStageLabel(stage)} ·{" "}
              {INVOICE_REGIONS[region].currencyFooterName}
            </span>
            <span className="font-semibold text-[#0B1733] dark:text-neutral-200">
              {formatMinorCurrency(totals.amountDueMinor, region)}
            </span>
          </div>
          <div className="overflow-x-auto pb-2">
            <InvoiceA4Preview data={liveDocumentData} />
          </div>
        </div>
      </div>

      <MarkPaidModal
        open={showPaidModal}
        amountDueMinor={totals.amountDueMinor}
        region={region}
        paidAt={paidAtInput}
        paymentMethod={paymentMethodInput}
        busy={busyAction !== null}
        onPaidAtChange={setPaidAtInput}
        onPaymentMethodChange={setPaymentMethodInput}
        onConfirm={async () => {
          const updated = await patchAction(
            { action: "mark_paid", paidAt: paidAtInput, paymentMethod: paymentMethodInput },
            "paid",
            "Converted {number} into a PAID Receipt."
          );
          if (updated) setShowPaidModal(false);
        }}
        onClose={() => setShowPaidModal(false)}
      />

      <EmailInvoiceModal
        open={showEmailModal}
        loading={emailLoading}
        sending={busyAction === "email"}
        to={emailTo}
        subject={emailSubject}
        body={emailBody}
        onToChange={setEmailTo}
        onSubjectChange={setEmailSubject}
        onBodyChange={setEmailBody}
        onSend={handleSendEmail}
        onClose={() => setShowEmailModal(false)}
      />

      <VoidInvoiceModal
        open={showVoidModal}
        invoiceNumber={savedInvoice?.number}
        reason={voidReason}
        busy={busyAction !== null}
        onReasonChange={setVoidReason}
        onConfirm={async () => {
          const updated = await patchAction(
            { action: "void", reason: voidReason },
            "void",
            "Voided {number}."
          );
          if (updated) setShowVoidModal(false);
        }}
        onClose={() => setShowVoidModal(false)}
      />
    </div>
  );
}