"use client";

import {
  INVOICE_REGIONS,
} from "@/config/invoice-regions";
import {
  computeInvoiceTotals,
  formatInvoiceDateDisplay,
  formatMinorCurrency,
  getAmountBarLabel,
  getStageLabel,
} from "@/lib/invoices/calculations";
import type { InvoiceDocumentData } from "@/lib/invoices/types";

export function InvoiceA4Preview({ data }: { data: InvoiceDocumentData }) {
  const regionMeta = INVOICE_REGIONS[data.region];
  const totals = computeInvoiceTotals({
    items: data.items,
    discountMinor: data.discountMinor,
    taxPercent: data.taxPercent,
    stage: data.stage,
    parentDepositMinor: data.depositReceivedMinor || undefined,
  });

  const isPaid = data.status === "PAID";
  const isVoid = data.status === "VOID";
  const docTitle = isPaid ? "Receipt" : "Invoice";
  const stageText = getStageLabel(data.stage);
  const chipText = isPaid ? `Paid · ${stageText}` : stageText;
  const dueBarLabel = getAmountBarLabel({ status: data.status, stage: data.stage });

  const clientRest = [
    data.client.businessName,
    data.client.email,
    data.client.address,
  ]
    .map((v) => (v || "").trim())
    .filter(Boolean)
    .join("\n");

  const detailRows: Array<[string, string]> = [
    ["Issued", formatInvoiceDateDisplay(data.issueDate, data.region) || "Not set"],
    [
      isPaid ? "Paid" : "Due",
      isPaid
        ? formatInvoiceDateDisplay(data.paidAt || data.issueDate, data.region)
        : formatInvoiceDateDisplay(data.dueDate, data.region) || "Not set",
    ],
    ["Currency", regionMeta.currency],
  ];
  if (data.proposalRef?.trim()) {
    detailRows.push(["Proposal", data.proposalRef.trim()]);
  }
  if (data.parentInvoiceNumber?.trim()) {
    detailRows.push(["Deposit ref", data.parentInvoiceNumber.trim()]);
  }

  return (
    <div
      className="relative mx-auto flex min-h-[1123px] w-[794px] flex-col bg-white text-[#0B1733] shadow-[0_1px_3px_rgba(11,23,51,0.08),0_12px_40px_rgba(11,23,51,0.08)]"
      style={{
        fontFamily: "var(--font-inter), Inter, system-ui, sans-serif",
        fontSize: "13px",
        lineHeight: 1.5,
      }}
    >
      {/* Header Band (5-stop gradient used ONLY here) */}
      <div
        className="flex items-start justify-between gap-6 px-[48px] pb-[30px] pt-[36px] text-white"
        style={{
          background:
            "linear-gradient(135deg,#071230 0%,#0F2A6B 40%,#1E4FCB 72%,#4FA3D9 92%,#A8E3E3 100%)",
        }}
      >
        <div className="flex items-center gap-3">
          <img
            src="/logo-ribbon.png"
            alt="Web by Janidu"
            className="h-[44px] w-auto object-contain"
          />
          <div>
            <div className="text-[19px] font-bold leading-tight tracking-[-0.01em] text-white">
              Web by Janidu
            </div>
            <div className="text-[11.5px] text-white/80">
              Independent Web Designer &amp; Developer · Sri Lanka
            </div>
          </div>
        </div>

        <div className="text-right">
          <h2 className="m-0 text-[34px] font-bold leading-none tracking-[-0.02em] text-white">
            {docTitle}
          </h2>
          {data.number ? (
            <p className="mt-2 text-[12px] text-white/85">No. {data.number}</p>
          ) : null}
        </div>
      </div>

      {/* PAID / VOID Stamp */}
      {isPaid ? (
        <div className="pointer-events-none absolute right-[56px] top-[178px] -rotate-8 rounded-[8px] border-[3px] border-[#1D4ED8] px-4 py-1 text-[26px] font-extrabold tracking-[0.12em] text-[#1D4ED8] opacity-85">
          PAID
        </div>
      ) : isVoid ? (
        <div className="pointer-events-none absolute right-[56px] top-[178px] -rotate-8 rounded-[8px] border-[3px] border-[#0A1A3F] px-4 py-1 text-[26px] font-extrabold tracking-[0.12em] text-[#0A1A3F] opacity-85">
          VOID
        </div>
      ) : null}

      {/* Main Sheet Body */}
      <div className="flex-1 px-[48px] pt-[30px]">
        {/* Three-Column Meta Row */}
        <div className="grid grid-cols-[1.2fr_1fr_1fr] gap-6 border-b border-[#E2E8F0] pb-[22px]">
          <div>
            <h4 className="mb-1.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#1D4ED8]">
              Billed to
            </h4>
            <p className="m-0 text-[14px] font-semibold text-[#0B1733]">
              {data.client.name || "Client name"}
            </p>
            {clientRest ? (
              <p className="m-0 whitespace-pre-line text-[#1F2A44]">{clientRest}</p>
            ) : null}
          </div>

          <div>
            <h4 className="mb-1.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#1D4ED8]">
              From
            </h4>
            <p className="m-0 text-[14px] font-semibold text-[#0B1733]">Web by Janidu</p>
            <p className="m-0 whitespace-pre-line text-[#1F2A44]">
              {[
                "Kandy, Sri Lanka",
                "hello@janidudev.com",
                `WhatsApp ${data.fromWhatsapp}`,
                "janidudev.com",
              ].join("\n")}
            </p>
          </div>

          <div>
            <h4 className="mb-1.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#1D4ED8]">
              Details
            </h4>
            <div className="grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-[3px]">
              {detailRows.map(([k, v]) => (
                <div key={k} className="contents">
                  <span className="text-[#475569]">{k}</span>
                  <b className="text-right font-semibold text-[#0B1733]">{v}</b>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Project Row */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] py-4">
          <div>
            <span className="text-[12px] text-[#475569]">Project</span>
            <div className="text-[15px] font-semibold text-[#0B1733]">
              {data.projectName || "Not set"}
            </div>
          </div>
          <span
            className={
              isPaid
                ? "whitespace-nowrap rounded-full border-[1.5px] border-[#1D4ED8] bg-[#1D4ED8] px-[10px] py-[4px] text-[11px] font-bold text-white"
                : "whitespace-nowrap rounded-full border-[1.5px] border-[#1D4ED8] px-[10px] py-[4px] text-[11px] font-bold text-[#1D4ED8]"
            }
          >
            {chipText}
          </span>
        </div>

        {/* Line Items Table */}
        <table className="mt-1.5 w-full border-collapse">
          <thead>
            <tr>
              <th className="border-b-[1.5px] border-[#0B1733] pb-2 pt-3 text-left text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#475569]">
                Description
              </th>
              <th className="border-b-[1.5px] border-[#0B1733] pb-2 pl-4 pt-3 text-right text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#475569]">
                Qty
              </th>
              <th className="border-b-[1.5px] border-[#0B1733] pb-2 pl-4 pt-3 text-right text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#475569]">
                Rate
              </th>
              <th className="border-b-[1.5px] border-[#0B1733] pb-2 pl-4 pt-3 text-right text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#475569]">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {totals.items.map((it, idx) => (
              <tr key={it.id || idx}>
                <td className="border-b border-[#E2E8F0] py-3 align-top">
                  <b className="block font-semibold text-[#0B1733]">
                    {it.name || "Item"}
                  </b>
                  {it.details ? (
                    <span className="whitespace-pre-line text-[12px] text-[#475569]">
                      {it.details}
                    </span>
                  ) : null}
                </td>
                <td className="whitespace-nowrap border-b border-[#E2E8F0] py-3 pl-4 text-right align-top text-[#0B1733]">
                  {it.qty}
                </td>
                <td className="whitespace-nowrap border-b border-[#E2E8F0] py-3 pl-4 text-right align-top text-[#0B1733]">
                  {formatMinorCurrency(it.rateMinor, data.region)}
                </td>
                <td className="whitespace-nowrap border-b border-[#E2E8F0] py-3 pl-4 text-right align-top text-[#0B1733]">
                  {formatMinorCurrency(it.amountMinor, data.region)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals Block */}
        <div className="mt-3.5 flex justify-end">
          <div className="w-[320px]">
            <div className="flex justify-between py-[5px] text-[#1F2A44]">
              <span>Subtotal</span>
              <span>{formatMinorCurrency(totals.subtotalMinor, data.region)}</span>
            </div>

            {totals.discountMinor > 0 ? (
              <div className="flex justify-between py-[5px] text-[#1F2A44]">
                <span>Discount</span>
                <span>− {formatMinorCurrency(totals.discountMinor, data.region)}</span>
              </div>
            ) : null}

            {totals.taxPercent > 0 ? (
              <div className="flex justify-between py-[5px] text-[#1F2A44]">
                <span>Tax ({totals.taxPercent}%)</span>
                <span>{formatMinorCurrency(totals.taxMinor, data.region)}</span>
              </div>
            ) : null}

            <div className="mt-1 flex justify-between border-t border-[#E2E8F0] pb-[5px] pt-[9px] font-semibold text-[#0B1733]">
              <span>Project total</span>
              <span>{formatMinorCurrency(totals.totalMinor, data.region)}</span>
            </div>

            {data.stage === "FINAL" ? (
              <div className="flex justify-between py-[5px] text-[#1F2A44]">
                <span>Deposit received (50%)</span>
                <span>
                  − {formatMinorCurrency(totals.depositReceivedMinor, data.region)}
                </span>
              </div>
            ) : null}

            <div className="mt-2.5 flex items-center justify-between rounded-[10px] bg-[#0A1A3F] px-4 py-[14px] text-white">
              <span className="pr-3 text-[12px] text-white/85">{dueBarLabel}</span>
              <b className="whitespace-nowrap text-[22px] font-bold tracking-[-0.01em] text-white">
                {formatMinorCurrency(totals.amountDueMinor, data.region)}
              </b>
            </div>
          </div>
        </div>

        {/* Lower Two Columns: Payment Details & Notes */}
        <div className="mt-[30px] grid grid-cols-2 gap-7 border-t border-[#E2E8F0] pt-5">
          <div>
            <h4 className="mb-1.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#1D4ED8]">
              Payment details
            </h4>
            <p className="m-0 whitespace-pre-line text-[12.5px] text-[#1F2A44]">
              {data.paymentDetails || ""}
            </p>
            {isPaid && data.paymentMethod ? (
              <p className="mt-2 text-[11.5px] font-semibold text-[#1D4ED8]">
                Paid via {data.paymentMethod}
              </p>
            ) : null}
          </div>

          <div>
            <h4 className="mb-1.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#1D4ED8]">
              Notes
            </h4>
            <p className="m-0 whitespace-pre-line text-[12.5px] text-[#1F2A44]">
              {data.notes || ""}
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mx-[48px] mt-7 flex items-center justify-between gap-4 border-t border-[#E2E8F0] pb-[26px] pt-4 text-[11.5px] text-[#475569]">
        <span>
          Thank you for your business. Questions?{" "}
          <b className="font-semibold text-[#0B1733]">hello@janidudev.com</b>
        </span>
        <span>Amounts in {regionMeta.currencyFooterName}</span>
      </div>
    </div>
  );
}
