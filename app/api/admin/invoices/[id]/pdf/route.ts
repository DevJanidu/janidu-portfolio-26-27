import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth-guard";
import {
  generateAndPersistInvoicePdf,
  recordInvoiceActivity,
} from "@/lib/invoices/repository";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  const { id } = await params;
  const url = new URL(request.url);
  const inline = url.searchParams.get("inline") === "1";
  const skipLog = url.searchParams.get("log") === "0";
  const force = url.searchParams.get("refresh") === "1";

  try {
    const result = await generateAndPersistInvoicePdf(id, {
      forceRegenerate: force,
    });
    if (!result) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    if (!skipLog) {
      await recordInvoiceActivity({
        invoiceId: id,
        action: "downloaded",
        meta: { filename: result.filename },
      });
    }

    return new NextResponse(new Uint8Array(result.buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${result.filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[admin/invoices/[id]/pdf GET]", err);
    return NextResponse.json({ error: "Failed to generate PDF." }, { status: 500 });
  }
}