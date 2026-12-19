import crypto from "crypto";
import { asc, desc, eq } from "drizzle-orm";
import {
  INVOICE_REGIONS,
  type InvoiceRegionCode,
  type InvoiceStage,
  type InvoiceStatus,
} from "@/config/invoice-regions";
import { getDb, schema } from "@/lib/db";
import {
  computeInvoiceTotals,
  sanitizePdfFilename,
  type InvoiceLineItemInput,
} from "@/lib/invoices/calculations";
import {
  allocateNextInvoiceNumber,
  syncCounterFloorFromNumber,
} from "@/lib/invoices/numbering";
import { getInvoiceSettings } from "@/lib/invoices/settings";
import { renderInvoicePdfBuffer } from "@/lib/invoices/pdf";
import type { InvoiceDocumentData } from "@/lib/invoices/types";
import {
  readStoredInvoicePdfBuffer,
  storeInvoicePdfBuffer,
} from "@/lib/storage";

export async function getInvoiceById(
  id: string
): Promise<InvoiceDocumentData | null> {
  const db = getDb();
  const [invRows, itemRows, logRows, invSettings] = await Promise.all([
    db.select().from(schema.invoices).where(eq(schema.invoices.id, id)).limit(1),
    db
      .select()
      .from(schema.invoiceItems)
      .where(eq(schema.invoiceItems.invoiceId, id))
      .orderBy(asc(schema.invoiceItems.position)),
    db
      .select()
      .from(schema.invoiceActivityLogs)
      .where(eq(schema.invoiceActivityLogs.invoiceId, id))
      .orderBy(desc(schema.invoiceActivityLogs.at)),
    getInvoiceSettings(),
  ]);

  const inv = invRows[0];
  if (!inv) return null;

  const [clientRows, parentRows] = await Promise.all([
    db
      .select()
      .from(schema.clients)
      .where(eq(schema.clients.id, inv.clientId))
      .limit(1),
    inv.parentInvoiceId
      ? db
          .select({ number: schema.invoices.number })
          .from(schema.invoices)
          .where(eq(schema.invoices.id, inv.parentInvoiceId))
          .limit(1)
      : Promise.resolve([]),
  ]);

  const client = clientRows[0];
  const region = (inv.region as InvoiceRegionCode) || "LK";
  const stage = (inv.stage as InvoiceStage) || "DEPOSIT";
  const status = (inv.status as InvoiceStatus) || "DRAFT";

  const items: InvoiceLineItemInput[] = itemRows.map((it) => ({
    id: it.id,
    position: it.position,
    name: it.name,
    details: it.details,
    qty: Number(it.qty),
    rateMinor: Number(it.rateMinor),
  }));

  const totals = computeInvoiceTotals({
    items,
    discountMinor: inv.discountMinor,
    taxPercent: Number(inv.taxPercent),
    stage,
    parentDepositMinor: inv.depositReceivedMinor || undefined,
  });

  return {
    id: inv.id,
    number: inv.number,
    region,
    currency: INVOICE_REGIONS[region].currency,
    status,
    stage,
    parentInvoiceId: inv.parentInvoiceId,
    parentInvoiceNumber: parentRows[0]?.number ?? null,
    proposalRef: inv.proposalRef,
    projectName: inv.projectName,
    issueDate: String(inv.issueDate).slice(0, 10),
    dueDate: String(inv.dueDate).slice(0, 10),
    paidAt: inv.paidAt ? String(inv.paidAt).slice(0, 10) : null,
    paymentMethod: inv.paymentMethod,
    paymentDetails:
      inv.paymentDetailsSnapshot ||
      invSettings.paymentDetailsByRegion[region] ||
      "",
    discountMinor: totals.discountMinor,
    taxPercent: totals.taxPercent,
    notes: inv.notes,
    fromWhatsapp: invSettings.fromWhatsapp,
    isSample: inv.isSample,
    pdfUrl: inv.pdfUrl,
    sentAt: inv.sentAt ? inv.sentAt.toISOString() : null,
    client: {
      id: client?.id,
      name: client?.name || "Client",
      businessName: client?.businessName || null,
      email: client?.email || null,
      address: client?.address || null,
    },
    items: totals.items,
    subtotalMinor: totals.subtotalMinor,
    taxMinor: totals.taxMinor,
    totalMinor: totals.totalMinor,
    depositReceivedMinor: totals.depositReceivedMinor,
    amountDueMinor: totals.amountDueMinor,
    activityLogs: logRows.map((l) => ({
      id: l.id,
      invoiceId: l.invoiceId,
      action: l.action,
      at: l.at.toISOString(),
      metaJson: l.metaJson || {},
    })),
  };
}

export async function generateAndPersistInvoicePdf(
  id: string,
  options: { forceRegenerate?: boolean } = {}
): Promise<{
  buffer: Buffer;
  filename: string;
  invoice: InvoiceDocumentData;
} | null> {
  const doc = await getInvoiceById(id);
  if (!doc) return null;

  const db = getDb();
  const row = (
    await db
      .select({ pdfStorageKey: schema.invoices.pdfStorageKey })
      .from(schema.invoices)
      .where(eq(schema.invoices.id, id))
      .limit(1)
  )[0];

  const filename = sanitizePdfFilename({
    status: doc.status,
    number: doc.number,
    clientBusiness: doc.client.businessName,
    clientName: doc.client.name,
  });

  if (!options.forceRegenerate && row?.pdfStorageKey && doc.status !== "DRAFT") {
    const cachedBuf = await readStoredInvoicePdfBuffer(row.pdfStorageKey);
    if (cachedBuf) {
      return { buffer: cachedBuf, filename, invoice: doc };
    }
  }

  const buffer = await renderInvoicePdfBuffer(doc);
  const { storageKey } = await storeInvoicePdfBuffer({
    invoiceId: id,
    status: doc.status,
    buffer,
  });
  const pdfUrl = `/api/admin/invoices/${id}/pdf`;

  await db
    .update(schema.invoices)
    .set({
      pdfUrl,
      pdfStorageKey: storageKey,
      updatedAt: new Date(),
    })
    .where(eq(schema.invoices.id, id));

  return { buffer, filename, invoice: { ...doc, pdfUrl } };
}

export async function recordInvoiceActivity(params: {
  invoiceId: string;
  action: string;
  meta?: Record<string, unknown>;
}): Promise<void> {
  await getDb().insert(schema.invoiceActivityLogs).values({
    id: crypto.randomUUID(),
    invoiceId: params.invoiceId,
    action: params.action,
    metaJson: params.meta || {},
  });
}

export async function resolveOrCreateInvoiceNumber(
  requestedNumber?: string | null
): Promise<string> {
  const clean = (requestedNumber || "").trim();
  if (clean) {
    await syncCounterFloorFromNumber(clean);
    return clean;
  }
  const allocated = await allocateNextInvoiceNumber();
  return allocated.number;
}
