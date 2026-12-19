import { desc, isNull } from "drizzle-orm";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-guard";
import { getDb, schema } from "@/lib/db";
import { getInvoiceById } from "@/lib/invoices/repository";
import {
  getDynamicInvoicePackagePresets,
  getInvoiceSettings,
} from "@/lib/invoices/settings";
import type { InvoiceClientInfo } from "@/lib/invoices/types";
import { InvoiceEditor } from "@/components/invoices/invoice-editor";

export const dynamic = "force-dynamic";

export default async function EditInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const db = getDb();

  const [invoice, clientRows, settings, packagePresets] = await Promise.all([
    getInvoiceById(id),
    db
      .select()
      .from(schema.clients)
      .where(isNull(schema.clients.deletedAt))
      .orderBy(desc(schema.clients.createdAt)),
    getInvoiceSettings(),
    getDynamicInvoicePackagePresets(),
  ]);

  if (!invoice) {
    notFound();
  }

  const initialClients: InvoiceClientInfo[] = clientRows.map((c) => ({
    id: c.id,
    name: c.name,
    businessName: c.businessName,
    email: c.email,
    phone: c.phone,
    address: c.address,
    country: c.country,
  }));

  return (
    <InvoiceEditor
      mode="edit"
      initialInvoice={invoice}
      initialClients={initialClients}
      settings={settings}
      packagePresets={packagePresets}
    />
  );
}