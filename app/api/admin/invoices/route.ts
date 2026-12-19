import crypto from "crypto";
import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  INVOICE_REGIONS,
  type InvoiceRegionCode,
  type InvoiceStage,
  type InvoiceStatus,
} from "@/config/invoice-regions";
import { logActivity, requireAdminApi } from "@/lib/auth-guard";
import { getDb, schema } from "@/lib/db";
import {
  computeInvoiceTotals,
  isInvoiceOverdue,
  todayInColombo,
} from "@/lib/invoices/calculations";
import { previewNextInvoiceNumber } from "@/lib/invoices/numbering";
import {
  getInvoiceById,
  recordInvoiceActivity,
  resolveOrCreateInvoiceNumber,
} from "@/lib/invoices/repository";
import { getInvoiceSettings } from "@/lib/invoices/settings";

const lineItemSchema = z.object({
  name: z.string().trim().min(1, "Item name is required.").max(200),
  details: z.string().max(1000).optional().default(""),
  qty: z.coerce.number().positive("Quantity must be greater than 0.").max(10000),
  rateMinor: z.coerce.number().int().min(0, "Rate cannot be negative.").max(1_000_000_000),
});

const createInvoiceSchema = z
  .object({
    number: z.string().trim().max(40).optional().nullable(),
    clientId: z.string().trim().min(1, "Please select a client."),
    region: z.enum(["LK", "US", "UK", "AU"]),
    stage: z.enum(["FULL", "DEPOSIT", "FINAL"]).default("DEPOSIT"),
    parentInvoiceId: z.string().trim().optional().nullable(),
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

export async function GET(request: Request) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const url = new URL(request.url);
    const statusFilter = (url.searchParams.get("status") || "ALL").toUpperCase();
    const regionFilter = (url.searchParams.get("region") || "ALL").toUpperCase();
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();

    const db = getDb();
    const [invoiceRows, clientRows, nextNumberPreview] = await Promise.all([
      db.select().from(schema.invoices).orderBy(desc(schema.invoices.issueDate), desc(schema.invoices.createdAt)),
      db.select().from(schema.clients),
      previewNextInvoiceNumber().catch(() => `JD-${new Date().getFullYear()}-001`),
    ]);

    const clientMap = new Map(clientRows.map((c) => [c.id, c]));
    const today = todayInColombo();

    const rows = invoiceRows
      .map((inv) => {
        const client = clientMap.get(inv.clientId);
        const region = inv.region as InvoiceRegionCode;
        const status = inv.status as InvoiceStatus;
        const stage = inv.stage as InvoiceStage;
        const issueDate = String(inv.issueDate).slice(0, 10);
        const dueDate = String(inv.dueDate).slice(0, 10);
        const overdue = isInvoiceOverdue({ status, dueDate, todayYmd: today });
        return {
          id: inv.id,
          number: inv.number,
          clientId: inv.clientId,
          clientName: client?.name || "Client",
          clientBusinessName: client?.businessName || null,
          clientEmail: client?.email || null,
          region,
          currency: inv.currency,
          status,
          stage,
          parentInvoiceId: inv.parentInvoiceId,
          proposalRef: inv.proposalRef,
          projectName: inv.projectName,
          issueDate,
          dueDate,
          paidAt: inv.paidAt ? String(inv.paidAt).slice(0, 10) : null,
          totalMinor: inv.totalMinor,
          amountDueMinor: inv.amountDueMinor,
          isSample: inv.isSample,
          overdue,
          pdfUrl: inv.pdfUrl,
        };
      })
      .filter((row) => {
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
            row.proposalRef || "",
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

    return NextResponse.json({ invoices: rows, nextNumberPreview });
  } catch (err) {
    console.error("[admin/invoices GET]", err);
    return NextResponse.json({ error: "Failed to load invoices." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const body = await request.json();
    const parsed = createInvoiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid invoice input." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const db = getDb();

    const [clientRows, invSettings] = await Promise.all([
      db.select().from(schema.clients).where(eq(schema.clients.id, d.clientId)).limit(1),
      getInvoiceSettings(),
    ]);

    if (!clientRows[0]) {
      return NextResponse.json({ error: "Selected client does not exist." }, { status: 404 });
    }

    let parentDepositMinor: number | null = null;
    if (d.parentInvoiceId) {
      const parentRows = await db
        .select()
        .from(schema.invoices)
        .where(eq(schema.invoices.id, d.parentInvoiceId))
        .limit(1);
      if (!parentRows[0]) {
        return NextResponse.json({ error: "Parent deposit invoice not found." }, { status: 404 });
      }
      parentDepositMinor = parentRows[0].amountDueMinor;
    }

    const totals = computeInvoiceTotals({
      items: d.items,
      discountMinor: d.discountMinor,
      taxPercent: d.taxPercent,
      stage: d.stage,
      parentDepositMinor,
    });

    if (d.discountMinor > totals.subtotalMinor) {
      return NextResponse.json(
        { error: "Discount cannot exceed invoice subtotal." },
        { status: 400 }
      );
    }

    const number = await resolveOrCreateInvoiceNumber(d.number);
    const id = `inv_${crypto.randomUUID().slice(0, 12)}`;
    const regionMeta = INVOICE_REGIONS[d.region];
    const paymentDetailsSnapshot =
      typeof d.paymentDetailsSnapshot === "string" && d.paymentDetailsSnapshot.trim()
        ? d.paymentDetailsSnapshot
        : invSettings.paymentDetailsByRegion[d.region];
    const notes = typeof d.notes === "string" ? d.notes : invSettings.defaultNotes;

    await db.insert(schema.invoices).values({
      id,
      number,
      clientId: d.clientId,
      region: d.region,
      currency: regionMeta.currency,
      status: "DRAFT",
      stage: d.stage,
      parentInvoiceId: d.parentInvoiceId || null,
      proposalRef: d.proposalRef?.trim() || null,
      projectName: d.projectName.trim(),
      issueDate: d.issueDate,
      dueDate: d.dueDate,
      paymentDetailsSnapshot,
      discountMinor: totals.discountMinor,
      taxPercent: String(totals.taxPercent),
      notes,
      subtotalMinor: totals.subtotalMinor,
      totalMinor: totals.totalMinor,
      depositReceivedMinor: totals.depositReceivedMinor,
      amountDueMinor: totals.amountDueMinor,
      isSample: false,
    });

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

    await Promise.all([
      recordInvoiceActivity({
        invoiceId: id,
        action: "created",
        meta: { number, stage: d.stage, region: d.region },
      }),
      logActivity({
        actorUserId: guard.session.user.id,
        action: "create_invoice",
        entityType: "invoice",
        entityId: id,
      }),
    ]);

    const created = await getInvoiceById(id);
    return NextResponse.json({ invoice: created }, { status: 201 });
  } catch (err) {
    const code = (err as { code?: string })?.code;
    if (code === "23505") {
      return NextResponse.json(
        { error: "That invoice number is already in use. Please choose another number." },
        { status: 409 }
      );
    }
    console.error("[admin/invoices POST]", err);
    return NextResponse.json({ error: "Failed to create invoice." }, { status: 500 });
  }
}