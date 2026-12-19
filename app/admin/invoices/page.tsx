import { desc } from "drizzle-orm";
import type {
  InvoiceRegionCode,
  InvoiceStage,
  InvoiceStatus,
} from "@/config/invoice-regions";
import { requireAdmin } from "@/lib/auth-guard";
import { getDb, schema } from "@/lib/db";
import { isInvoiceOverdue, todayInColombo } from "@/lib/invoices/calculations";
import { previewNextInvoiceNumber } from "@/lib/invoices/numbering";
import {
  InvoicesListClient,
  type InvoiceListRow,
} from "@/components/invoices/invoices-list-client";

export const dynamic = "force-dynamic";

export default async function AdminInvoicesPage() {
  await requireAdmin();
  const db = getDb();

  const [invRows, clientRows, nextNumberPreview] = await Promise.all([
    db
      .select()
      .from(schema.invoices)
      .orderBy(desc(schema.invoices.issueDate), desc(schema.invoices.createdAt)),
    db.select().from(schema.clients),
    previewNextInvoiceNumber().catch(() => `JD-${new Date().getFullYear()}-001`),
  ]);

  const clientMap = new Map(clientRows.map((c) => [c.id, c]));
  const today = todayInColombo();

  const rows: InvoiceListRow[] = invRows.map((inv) => {
    const client = clientMap.get(inv.clientId);
    const status = inv.status as InvoiceStatus;
    const dueDate = String(inv.dueDate).slice(0, 10);
    return {
      id: inv.id,
      number: inv.number,
      clientId: inv.clientId,
      clientName: client?.name || "Client",
      clientBusinessName: client?.businessName || null,
      region: inv.region as InvoiceRegionCode,
      currency: inv.currency,
      status,
      stage: inv.stage as InvoiceStage,
      projectName: inv.projectName,
      issueDate: String(inv.issueDate).slice(0, 10),
      dueDate,
      paidAt: inv.paidAt ? String(inv.paidAt).slice(0, 10) : null,
      totalMinor: inv.totalMinor,
      amountDueMinor: inv.amountDueMinor,
      isSample: inv.isSample,
      overdue: isInvoiceOverdue({ status, dueDate, todayYmd: today }),
    };
  });

  return (
    <InvoicesListClient
      initialInvoices={rows}
      nextNumberPreview={nextNumberPreview}
    />
  );
}