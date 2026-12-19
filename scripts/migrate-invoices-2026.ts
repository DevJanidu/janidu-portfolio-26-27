import { config } from "dotenv";
config({ path: ".env.local" });
import { getSql } from "../lib/db";

async function main() {
  const sql = getSql();
  console.log("[migrate-invoices-2026] Running additive invoicing schema migration...");

  const statements = [
    `ALTER TABLE clients ADD COLUMN IF NOT EXISTS address text`,

    `CREATE TABLE IF NOT EXISTS invoice_counters (
      year integer PRIMARY KEY,
      last_seq integer NOT NULL DEFAULT 0,
      updated_at timestamptz NOT NULL DEFAULT NOW()
    )`,

    `CREATE TABLE IF NOT EXISTS invoice_settings (
      key text PRIMARY KEY,
      value_json jsonb NOT NULL DEFAULT '{}'::jsonb,
      updated_at timestamptz NOT NULL DEFAULT NOW()
    )`,

    `CREATE TABLE IF NOT EXISTS invoices (
      id text PRIMARY KEY,
      number text NOT NULL UNIQUE,
      client_id text NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
      region text NOT NULL DEFAULT 'LK',
      currency text NOT NULL DEFAULT 'LKR',
      status text NOT NULL DEFAULT 'DRAFT',
      stage text NOT NULL DEFAULT 'DEPOSIT',
      parent_invoice_id text,
      proposal_ref text,
      project_name text NOT NULL,
      issue_date date NOT NULL,
      due_date date NOT NULL,
      paid_at date,
      payment_method text,
      payment_details_snapshot text NOT NULL DEFAULT '',
      discount_minor integer NOT NULL DEFAULT 0,
      tax_percent numeric(5, 2) NOT NULL DEFAULT 0,
      notes text NOT NULL DEFAULT '',
      subtotal_minor integer NOT NULL DEFAULT 0,
      total_minor integer NOT NULL DEFAULT 0,
      deposit_received_minor integer NOT NULL DEFAULT 0,
      amount_due_minor integer NOT NULL DEFAULT 0,
      is_sample boolean NOT NULL DEFAULT false,
      pdf_url text,
      pdf_storage_key text,
      sent_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT NOW(),
      updated_at timestamptz NOT NULL DEFAULT NOW()
    )`,
    `CREATE INDEX IF NOT EXISTS idx_invoices_client ON invoices (client_id)`,
    `CREATE INDEX IF NOT EXISTS idx_invoices_status_region ON invoices (status, region, issue_date)`,

    `CREATE TABLE IF NOT EXISTS invoice_items (
      id text PRIMARY KEY,
      invoice_id text NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
      position integer NOT NULL DEFAULT 0,
      name text NOT NULL,
      details text NOT NULL DEFAULT '',
      qty numeric(10, 2) NOT NULL DEFAULT 1,
      rate_minor integer NOT NULL DEFAULT 0,
      amount_minor integer NOT NULL DEFAULT 0
    )`,
    `CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice ON invoice_items (invoice_id, position)`,

    `CREATE TABLE IF NOT EXISTS invoice_activity_logs (
      id text PRIMARY KEY,
      invoice_id text NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
      action text NOT NULL,
      at timestamptz NOT NULL DEFAULT NOW(),
      meta_json jsonb NOT NULL DEFAULT '{}'::jsonb
    )`,
    `CREATE INDEX IF NOT EXISTS idx_invoice_activity_invoice ON invoice_activity_logs (invoice_id, at)`,
  ];

  for (const stmt of statements) {
    await sql.query(stmt);
  }

  console.log("[migrate-invoices-2026] Migration complete.");
}

main().catch((err) => {
  console.error("[migrate-invoices-2026] Failed:", err);
  process.exit(1);
});
