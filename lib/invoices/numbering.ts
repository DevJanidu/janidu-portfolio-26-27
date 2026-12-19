import { getSql } from "@/lib/db";

export function formatInvoiceNumber(year: number, seq: number): string {
  return `JD-${year}-${String(seq).padStart(3, "0")}`;
}

export function getColomboYear(now: Date = new Date()): number {
  const y = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Colombo",
    year: "numeric",
  }).format(now);
  return Number(y) || now.getUTCFullYear();
}

/**
 * Atomically reserves and returns the next sequential invoice number `JD-{YYYY}-{NNN}`
 * inside PostgreSQL using an atomic UPSERT row lock—guaranteeing zero duplicates
 * even when concurrent requests arrive simultaneously.
 */
export async function allocateNextInvoiceNumber(
  year: number = getColomboYear()
): Promise<{ number: string; year: number; seq: number }> {
  const sql = getSql();
  const rows = (await sql.query(
    `INSERT INTO invoice_counters (year, last_seq, updated_at)
     VALUES ($1, 1, NOW())
     ON CONFLICT (year)
     DO UPDATE SET last_seq = invoice_counters.last_seq + 1, updated_at = NOW()
     RETURNING last_seq`,
    [year]
  )) as Array<{ last_seq: number }>;

  const seq = Number(rows[0]?.last_seq || 1);
  return {
    number: formatInvoiceNumber(year, seq),
    year,
    seq,
  };
}

/**
 * Non-mutating preview of the next sequential number for the editor / settings UI.
 */
export async function previewNextInvoiceNumber(
  year: number = getColomboYear()
): Promise<string> {
  const sql = getSql();
  const rows = (await sql.query(
    `SELECT last_seq FROM invoice_counters WHERE year = $1 LIMIT 1`,
    [year]
  )) as Array<{ last_seq: number }>;
  const nextSeq = Number(rows[0]?.last_seq || 0) + 1;
  return formatInvoiceNumber(year, nextSeq);
}

/**
 * When a user manually edits an invoice number before first save (e.g. `JD-2026-010`),
 * advance the counter to at least that sequence so subsequent auto-numbers never collide.
 */
export async function syncCounterFloorFromNumber(invoiceNumber: string): Promise<void> {
  const match = /^JD-(\d{4})-(\d+)$/.exec(invoiceNumber.trim());
  if (!match) return;
  const year = Number(match[1]);
  const seq = Number(match[2]);
  if (!Number.isFinite(year) || !Number.isFinite(seq) || seq <= 0) return;

  const sql = getSql();
  await sql.query(
    `INSERT INTO invoice_counters (year, last_seq, updated_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (year)
     DO UPDATE SET last_seq = GREATEST(invoice_counters.last_seq, EXCLUDED.last_seq), updated_at = NOW()`,
    [year, seq]
  );
}
