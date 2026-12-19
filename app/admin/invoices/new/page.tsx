import { desc, isNull } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth-guard";
import { getDb, schema } from "@/lib/db";
import {
  getDynamicInvoicePackagePresets,
  getInvoiceSettings,
} from "@/lib/invoices/settings";
import type { InvoiceClientInfo } from "@/lib/invoices/types";
import { InvoiceEditor } from "@/components/invoices/invoice-editor";

export const dynamic = "force-dynamic";

export default async function NewInvoicePage() {
  await requireAdmin();
  const db = getDb();

  const [clientRows, settings, packagePresets] = await Promise.all([
    db
      .select()
      .from(schema.clients)
      .where(isNull(schema.clients.deletedAt))
      .orderBy(desc(schema.clients.createdAt)),
    getInvoiceSettings(),
    getDynamicInvoicePackagePresets(),
  ]);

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
      mode="create"
      initialClients={initialClients}
      settings={settings}
      packagePresets={packagePresets}
    />
  );
}