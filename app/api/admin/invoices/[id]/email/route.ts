import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { INVOICE_REGIONS } from "@/config/invoice-regions";
import { logActivity, requireAdminApi } from "@/lib/auth-guard";
import { getDb, schema } from "@/lib/db";
import { getEmailFromAddress, sendTransactionalEmail } from "@/lib/email/resend";
import {
  formatInvoiceDateDisplay,
  formatMinorCurrency,
  getAmountBarLabel,
} from "@/lib/invoices/calculations";
import {
  generateAndPersistInvoicePdf,
  getInvoiceById,
  recordInvoiceActivity,
} from "@/lib/invoices/repository";
import type { InvoiceDocumentData } from "@/lib/invoices/types";

function buildEmailDraft(inv: InvoiceDocumentData) {
  const isReceipt = inv.status === "PAID";
  const docType = isReceipt ? "Receipt" : "Invoice";
  const firstName = (inv.client.name || "there").split(/\s+/)[0] || "there";
  const regionMeta = INVOICE_REGIONS[inv.region];
  const amountLabel = getAmountBarLabel({ status: inv.status, stage: inv.stage });
  const formattedAmount = formatMinorCurrency(inv.amountDueMinor, inv.region);
  const dueDisplay = formatInvoiceDateDisplay(inv.dueDate, inv.region);
  const paidDisplay = inv.paidAt ? formatInvoiceDateDisplay(inv.paidAt, inv.region) : "";

  const subject = `${docType} ${inv.number} from Web by Janidu`;
  const lines: string[] = [
    `Hi ${firstName},`,
    "",
  ];

  if (isReceipt) {
    lines.push(
      `Thank you for your payment. Please find attached receipt ${inv.number} for ${inv.projectName}.`
    );
    lines.push("");
    lines.push(`Project: ${inv.projectName}`);
    lines.push(`${amountLabel}: ${formattedAmount}`);
    if (paidDisplay) lines.push(`Paid date: ${paidDisplay}`);
  } else {
    lines.push(
      `Please find attached invoice ${inv.number} for ${inv.projectName} (${regionMeta.currencyFooterName}).`
    );
    lines.push("");
    lines.push(`Project: ${inv.projectName}`);
    lines.push(`${amountLabel}: ${formattedAmount}`);
    lines.push(`Due date: ${dueDisplay}`);
    lines.push(`Payment reference: ${inv.number}`);
  }

  lines.push("");
  lines.push(
    `Questions? Reply to hello@janidudev.com or WhatsApp ${inv.fromWhatsapp}.`
  );
  lines.push("");
  lines.push("Best regards,");
  lines.push("Web by Janidu · Independent Web Designer & Developer");
  lines.push("https://janidudev.com");

  return { subject, textBody: lines.join("\n") };
}

function textToSimpleHtml(text: string): string {
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br />");
  return `<div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0B1733; font-size: 14px; line-height: 1.6;">${escaped}</div>`;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  const { id } = await params;
  const inv = await getInvoiceById(id);
  if (!inv) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }
  if (inv.status === "VOID") {
    return NextResponse.json(
      { error: "Voided invoices cannot be emailed." },
      { status: 409 }
    );
  }

  const draft = buildEmailDraft(inv);
  return NextResponse.json({
    to: inv.client.email || "",
    from: getEmailFromAddress(),
    subject: draft.subject,
    textBody: draft.textBody,
  });
}

const sendSchema = z.object({
  to: z.string().trim().email("Enter a valid client email address."),
  subject: z.string().trim().min(1).max(200),
  textBody: z.string().trim().min(1).max(5000),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  const { id } = await params;
  const inv = await getInvoiceById(id);
  if (!inv) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }
  if (inv.status === "VOID") {
    return NextResponse.json(
      { error: "Voided invoices cannot be emailed." },
      { status: 409 }
    );
  }

  try {
    const body = await request.json();
    const parsed = sendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email details." },
        { status: 400 }
      );
    }

    const pdf = await generateAndPersistInvoicePdf(id, {
      forceRegenerate: inv.status === "DRAFT",
    });
    if (!pdf) {
      return NextResponse.json({ error: "Could not prepare PDF attachment." }, { status: 500 });
    }

    const result = await sendTransactionalEmail({
      to: parsed.data.to,
      replyTo: "hello@janidudev.com",
      subject: parsed.data.subject,
      text: parsed.data.textBody,
      html: textToSimpleHtml(parsed.data.textBody),
      templateName: inv.status === "PAID" ? "client_receipt" : "client_invoice",
      attachments: [
        {
          filename: pdf.filename,
          content: pdf.buffer,
          contentType: "application/pdf",
        },
      ],
    });

    if (!result.sent) {
      return NextResponse.json(
        {
          error:
            "Email provider is not configured (missing RESEND_API_KEY / SMTP env vars). Download the PDF and send it manually, or configure email env vars first.",
        },
        { status: 503 }
      );
    }

    const db = getDb();
    if (inv.status === "DRAFT") {
      await db
        .update(schema.invoices)
        .set({
          status: "SENT",
          sentAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(schema.invoices.id, id));
      await recordInvoiceActivity({
        invoiceId: id,
        action: "sent",
        meta: { via: "email" },
      });
    }

    await Promise.all([
      recordInvoiceActivity({
        invoiceId: id,
        action: "emailed",
        meta: {
          to: parsed.data.to,
          subject: parsed.data.subject,
          providerId: result.id || null,
        },
      }),
      logActivity({
        actorUserId: guard.session.user.id,
        action: "email_invoice",
        entityType: "invoice",
        entityId: id,
      }),
    ]);

    const updated = await getInvoiceById(id);
    return NextResponse.json({ sent: true, invoice: updated });
  } catch (err) {
    console.error("[admin/invoices/[id]/email POST]", err);
    return NextResponse.json({ error: "Failed to send invoice email." }, { status: 500 });
  }
}