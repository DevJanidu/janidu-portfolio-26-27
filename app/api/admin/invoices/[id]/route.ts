import crypto from "crypto";
import { and, asc, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  INVOICE_REGIONS,
  type InvoiceStage,
} from "@/config/invoice-regions";
import { logActivity, requireAdminApi } from "@/lib/auth-guard";
import { getDb, schema } from "@/lib/db";
import {
  addDaysYmd,
  computeInvoiceTotals,
  todayInColombo,
} from "@/lib/invoices/calculations";
import { allocateNextInvoiceNumber } from "@/lib/invoices/numbering";
import {
  generateAndPersistInvoicePdf,
  getInvoiceById,
  recordInvoiceActivity,
} from "@/lib/invoices/repository";
import { getInvoiceSettings } from "@/lib/invoices/settings";

const lineItemSchema = z.object({
  name: z.string().trim().min(1, "Item name is required.").max(200),
  details: z.string().max(1000).optional().default(""),
  qty: z.coerce.number().positive("Quantity must be greater than 0.").max(10000),
  rateMinor: z.coerce.number().int().min(0, "Rate cannot be negative.").max(1_000_000_000),
});

const updateDraftSchema = z
  .object({
    action: z.literal("update_draft").optional(),
    number: z.string().trim().max(40).optional(),
    clientId: z.string().trim().min(1, "Please select a client."),
    region: z.enum(["LK", "US", "UK", "AU"]),
    stage: z.enum(["FULL", "DEPOSIT", "FINAL"]),
    proposalRef: z.string().trim().max(80).optional().nullable(),
    projectName: z.string().trim().min(1, "Project name is required.").max(200),
    issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid issue date."),
    dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid due date."),
    discountMinor: z.coerce.number().int().min(0).default(0),
    taxPercent: z.coerce.number().min(0).max(100).default(0),
    notes: z.string().max(4000).optional(),
    paymentDetailsSnapshot: z.string().max(2000).optional(),
    items: z.array(lineItemSchema).min(1, "Add at least one line item."),
  })
  .refine((d) => d.dueDate >= d.issueDate, {
    message: "Due date cannot be before issue date.",
    path: ["dueDate"],
  });

const markPaidSchema = z.object({
  action: z.literal("mark_paid"),
  paidAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid payment date.").optional(),
  paymentMethod: z.string().trim().min(1, "Enter the payment method.").max(120),
});

const actionOnlySchema = z.object({
  action: z.enum(["mark_sent", "void", "create_final"]),
  reason: z.string().trim().max(300).optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  const { id } = await params;
  const invoice = await getInvoiceById(id);
  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }
  return NextResponse.json({ invoice });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  const { id } = await params;
  const db = getDb();

  try {
    const existingRows = await db
      .select()
      .from(schema.invoices)
      .where(eq(schema.invoices.id, id))
      .limit(1);
    const existing = existingRows[0];
    if (!existing) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    const body = await request.json();
    const action = typeof body?.action === "string" ? body.action : "update_draft";

    if (action === "mark_sent") {
      if (existing.status !== "DRAFT") {
        return NextResponse.json(
          { error: "Only draft invoices can be marked as sent." },
          { status: 409 }
        );
      }
      await db
        .update(schema.invoices)
        .set({
          status: "SENT",
          sentAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(schema.invoices.id, id));

      await Promise.all([
        recordInvoiceActivity({ invoiceId: id, action: "sent" }),
        logActivity({
          actorUserId: guard.session.user.id,
          action: "mark_invoice_sent",
          entityType: "invoice",
          entityId: id,
        }),
      ]);
      await generateAndPersistInvoicePdf(id, { forceRegenerate: true }).catch((e) =>
        console.warn("[mark_sent pdf]", e)
      );
      const updated = await getInvoiceById(id);
      return NextResponse.json({ invoice: updated });
    }

    if (action === "mark_paid") {
      if (existing.status === "VOID") {
        return NextResponse.json(
          { error: "Voided invoices cannot be marked as paid." },
          { status: 409 }
        );
      }
      const parsed = markPaidSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid payment details." },
          { status: 400 }
        );
      }
      const paidAt = parsed.data.paidAt || todayInColombo();
      await db
        .update(schema.invoices)
        .set({
          status: "PAID",
          paidAt,
          paymentMethod: parsed.data.paymentMethod.trim(),
          sentAt: existing.sentAt ?? new Date(),
          updatedAt: new Date(),
        })
        .where(eq(schema.invoices.id, id));

      await Promise.all([
        recordInvoiceActivity({
          invoiceId: id,
          action: "paid",
          meta: { paidAt, paymentMethod: parsed.data.paymentMethod.trim() },
        }),
        logActivity({
          actorUserId: guard.session.user.id,
          action: "mark_invoice_paid",
          entityType: "invoice",
          entityId: id,
        }),
      ]);
      await generateAndPersistInvoicePdf(id, { forceRegenerate: true }).catch((e) =>
        console.warn("[mark_paid pdf]", e)
      );
      const updated = await getInvoiceById(id);
      return NextResponse.json({ invoice: updated });
    }

    if (action === "void") {
      if (existing.status === "VOID") {
        return NextResponse.json({ error: "Invoice is already void." }, { status: 409 });
      }
      const parsed = actionOnlySchema.safeParse(body);
      const reason = parsed.success ? parsed.data.reason : undefined;

      await db
        .update(schema.invoices)
        .set({
          status: "VOID",
          updatedAt: new Date(),
        })
        .where(eq(schema.invoices.id, id));

      await Promise.all([
        recordInvoiceActivity({
          invoiceId: id,
          action: "voided",
          meta: reason ? { reason } : {},
        }),
        logActivity({
          actorUserId: guard.session.user.id,
          action: "void_invoice",
          entityType: "invoice",
          entityId: id,
        }),
      ]);
      await generateAndPersistInvoicePdf(id, { forceRegenerate: true }).catch((e) =>
        console.warn("[void pdf]", e)
      );
      const updated = await getInvoiceById(id);
      return NextResponse.json({ invoice: updated });
    }

    if (action === "create_final") {
      if (existing.stage !== "DEPOSIT" || existing.status !== "PAID") {
        return NextResponse.json(
          { error: "Final 50% invoices can only be created from a paid 50% deposit invoice." },
          { status: 409 }
        );
      }

      const existingFinals = await db
        .select({ id: schema.invoices.id, number: schema.invoices.number })
        .from(schema.invoices)
        .where(
          and(
            eq(schema.invoices.parentInvoiceId, existing.id),
            ne(schema.invoices.status, "VOID")
          )
        )
        .limit(1);

      if (existingFinals[0]) {
        return NextResponse.json(
          {
            error: `Final invoice ${existingFinals[0].number} already exists for this deposit.`,
            existingFinalId: existingFinals[0].id,
          },
          { status: 409 }
        );
      }

      const [parentItems, invSettings, allocated] = await Promise.all([
        db
          .select()
          .from(schema.invoiceItems)
          .where(eq(schema.invoiceItems.invoiceId, existing.id))
          .orderBy(asc(schema.invoiceItems.position)),
        getInvoiceSettings(),
        allocateNextInvoiceNumber(),
      ]);

      const issueDate = todayInColombo();
      const dueDate = addDaysYmd(issueDate, invSettings.defaultDueDays);
      const finalTotals = computeInvoiceTotals({
        items: parentItems.map((it) => ({
          name: it.name,
          details: it.details,
          qty: Number(it.qty),
          rateMinor: it.rateMinor,
        })),
        discountMinor: existing.discountMinor,
        taxPercent: Number(existing.taxPercent),
        stage: "FINAL",
        parentDepositMinor: existing.amountDueMinor,
      });

      const finalId = `inv_${crypto.randomUUID().slice(0, 12)}`;
      await db.insert(schema.invoices).values({
        id: finalId,
        number: allocated.number,
        clientId: existing.clientId,
        region: existing.region,
        currency: existing.currency,
        status: "DRAFT",
        stage: "FINAL",
        parentInvoiceId: existing.id,
        proposalRef: existing.proposalRef,
        projectName: existing.projectName,
        issueDate,
        dueDate,
        paymentDetailsSnapshot: existing.paymentDetailsSnapshot,
        discountMinor: finalTotals.discountMinor,
        taxPercent: String(finalTotals.taxPercent),
        notes: existing.notes,
        subtotalMinor: finalTotals.subtotalMinor,
        totalMinor: finalTotals.totalMinor,
        depositReceivedMinor: finalTotals.depositReceivedMinor,
        amountDueMinor: finalTotals.amountDueMinor,
        isSample: existing.isSample,
      });

      if (finalTotals.items.length > 0) {
        await db.insert(schema.invoiceItems).values(
          finalTotals.items.map((it) => ({
            id: `iit_${crypto.randomUUID().slice(0, 12)}`,
            invoiceId: finalId,
            position: it.position,
            name: it.name,
            details: it.details,
            qty: String(it.qty),
            rateMinor: it.rateMinor,
            amountMinor: it.amountMinor,
          }))
        );
      }

      await Promise.all([
        recordInvoiceActivity({
          invoiceId: finalId,
          action: "created",
          meta: {
            number: allocated.number,
            stage: "FINAL",
            parentInvoiceId: existing.id,
            parentInvoiceNumber: existing.number,
          },
        }),
        logActivity({
          actorUserId: guard.session.user.id,
          action: "create_final_invoice",
          entityType: "invoice",
          entityId: finalId,
        }),
      ]);

      const created = await getInvoiceById(finalId);
      return NextResponse.json({ invoice: created }, { status: 201 });
    }

    // Default: update draft fields & line items
    if (existing.status !== "DRAFT") {
      return NextResponse.json(
        {
          error:
            "Sent, paid, or void invoices are locked. Void and re-issue a new invoice to make changes.",
        },
        { status: 409 }
      );
    }

    const parsed = updateDraftSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid invoice input." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.number && d.number !== existing.number) {
      return NextResponse.json(
        { error: "Invoice numbers cannot be edited after the draft has been saved." },
        { status: 409 }
      );
    }

    const clientRows = await db
      .select({ id: schema.clients.id })
      .from(schema.clients)
      .where(eq(schema.clients.id, d.clientId))
      .limit(1);
    if (!clientRows[0]) {
      return NextResponse.json({ error: "Selected client does not exist." }, { status: 404 });
    }

    const invSettings = await getInvoiceSettings();
    const totals = computeInvoiceTotals({
      items: d.items,
      discountMinor: d.discountMinor,
      taxPercent: d.taxPercent,
      stage: d.stage as InvoiceStage,
      parentDepositMinor: existing.depositReceivedMinor || undefined,
    });

    if (d.discountMinor > totals.subtotalMinor) {
      return NextResponse.json(
        { error: "Discount cannot exceed invoice subtotal." },
        { status: 400 }
      );
    }

    const regionMeta = INVOICE_REGIONS[d.region];
    const nextPaymentDetails =
      d.region !== existing.region
        ? invSettings.paymentDetailsByRegion[d.region]
        : typeof d.paymentDetailsSnapshot === "string"
        ? d.paymentDetailsSnapshot
        : existing.paymentDetailsSnapshot;

    await db
      .update(schema.invoices)
      .set({
        clientId: d.clientId,
        region: d.region,
        currency: regionMeta.currency,
        stage: d.stage,
        proposalRef: d.proposalRef?.trim() || null,
        projectName: d.projectName.trim(),
        issueDate: d.issueDate,
        dueDate: d.dueDate,
        paymentDetailsSnapshot: nextPaymentDetails,
        discountMinor: totals.discountMinor,
        taxPercent: String(totals.taxPercent),
        notes: typeof d.notes === "string" ? d.notes : existing.notes,
        subtotalMinor: totals.subtotalMinor,
        totalMinor: totals.totalMinor,
        depositReceivedMinor: totals.depositReceivedMinor,
        amountDueMinor: totals.amountDueMinor,
        pdfUrl: null,
        pdfStorageKey: null,
        updatedAt: new Date(),
      })
      .where(eq(schema.invoices.id, id));

    await db.delete(schema.invoiceItems).where(eq(schema.invoiceItems.invoiceId, id));
    await db.insert(schema.invoiceItems).values(
      totals.items.map((it) => ({
        id: `iit_${crypto.randomUUID().slice(0, 12)}`,
        invoiceId: id,
        position: it.position,
        name: it.name.trim(),
        details: it.details.trim(),
        qty: String(it.qty),
        rateMinor: it.rateMinor,
        amountMinor: it.amountMinor,
      }))
    );

    await logActivity({
      actorUserId: guard.session.user.id,
      action: "update_invoice_draft",
      entityType: "invoice",
      entityId: id,
    });

    const updated = await getInvoiceById(id);
    return NextResponse.json({ invoice: updated });
  } catch (err) {
    console.error("[admin/invoices/[id] PATCH]", err);
    return NextResponse.json({ error: "Failed to update invoice." }, { status: 500 });
  }
}