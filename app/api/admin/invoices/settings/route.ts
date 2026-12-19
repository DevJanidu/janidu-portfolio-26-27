import { NextResponse } from "next/server";
import { z } from "zod";
import { logActivity, requireAdminApi } from "@/lib/auth-guard";
import { getInvoiceSettings, saveInvoiceSettings } from "@/lib/invoices/settings";

const updateSchema = z.object({
  paymentDetailsByRegion: z
    .object({
      LK: z.string().max(2000),
      US: z.string().max(2000),
      UK: z.string().max(2000),
      AU: z.string().max(2000),
    })
    .optional(),
  defaultNotes: z.string().trim().min(1).max(4000).optional(),
  defaultDueDays: z.coerce.number().int().min(0).max(90).optional(),
  fromWhatsapp: z.string().trim().min(3).max(40).optional(),
});

export async function GET() {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const settings = await getInvoiceSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("[admin/invoices/settings GET]", err);
    return NextResponse.json(
      { error: "Failed to load invoicing settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid invoicing settings." },
        { status: 400 }
      );
    }

    const saved = await saveInvoiceSettings(parsed.data);
    await logActivity({
      actorUserId: guard.session.user.id,
      action: "update_invoice_settings",
      entityType: "invoice_settings",
      entityId: "invoicing_config",
    });

    const full = await getInvoiceSettings();
    return NextResponse.json({ settings: { ...saved, nextNumberPreview: full.nextNumberPreview } });
  } catch (err) {
    console.error("[admin/invoices/settings PATCH]", err);
    return NextResponse.json(
      { error: "Failed to save invoicing settings." },
      { status: 500 }
    );
  }
}