import { config } from "dotenv";
config({ path: ".env.local" });
import { getSql } from "../lib/db";

async function main() {
  const sql = getSql();
  console.log("[migrate-2026] Running additive non-destructive schema migration...");

  const statements = [
    // 1. Projects: separate lifecycle_status from publication status, thumbnail_media_id, service_category, client permission
    `ALTER TABLE projects ADD COLUMN IF NOT EXISTS thumbnail_media_id text REFERENCES media_assets(id) ON DELETE SET NULL`,
    `ALTER TABLE projects ADD COLUMN IF NOT EXISTS lifecycle_status text NOT NULL DEFAULT 'completed'`,
    `ALTER TABLE projects ADD COLUMN IF NOT EXISTS service_category text`,
    `ALTER TABLE projects ADD COLUMN IF NOT EXISTS client_permission_confirmed boolean NOT NULL DEFAULT false`,

    // 2. Inquiries: retention & policy acceptance fields
    `ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS is_spam boolean NOT NULL DEFAULT false`,
    `ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS legal_hold boolean NOT NULL DEFAULT false`,
    `ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS retention_exempt_reason text`,
    `ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS last_contacted_at timestamptz`,
    `ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS policy_version text`,
    `ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS policy_accepted_at timestamptz`,

    // 3. Client Projects: policy acceptance & invoice/receipt references
    `ALTER TABLE client_projects ADD COLUMN IF NOT EXISTS policy_version text`,
    `ALTER TABLE client_projects ADD COLUMN IF NOT EXISTS agreement_accepted_at timestamptz`,
    `ALTER TABLE client_projects ADD COLUMN IF NOT EXISTS advance_invoice_ref text`,
    `ALTER TABLE client_projects ADD COLUMN IF NOT EXISTS final_invoice_ref text`,

    // 4. Site Settings: owner-controlled regional pricing & legal policy metadata
    `ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS regional_pricing_json jsonb`,
    `ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS legal_meta_json jsonb`,

    // 5. Services: pillar classification & SEO slug support
    `ALTER TABLE services ADD COLUMN IF NOT EXISTS service_pillar text NOT NULL DEFAULT 'website_development'`,

    // 6. FAQs table (dashboard-manageable)
    `CREATE TABLE IF NOT EXISTS faqs (
      id text PRIMARY KEY,
      question text NOT NULL,
      answer text NOT NULL,
      category text NOT NULL DEFAULT 'general',
      display_order integer NOT NULL DEFAULT 0,
      is_visible boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT NOW(),
      updated_at timestamptz NOT NULL DEFAULT NOW(),
      deleted_at timestamptz
    )`,
    `CREATE INDEX IF NOT EXISTS idx_faqs_order ON faqs (display_order, is_visible)`,

    // 7. Privacy Requests table (minimal compliance audit log without unnecessary PII)
    `CREATE TABLE IF NOT EXISTS privacy_requests (
      id text PRIMARY KEY,
      request_type text NOT NULL,
      requester_email_hash text NOT NULL,
      requester_contact_hint text NOT NULL,
      status text NOT NULL DEFAULT 'received',
      verification_method text,
      notes text NOT NULL DEFAULT '',
      policy_version text,
      received_at timestamptz NOT NULL DEFAULT NOW(),
      completed_at timestamptz
    )`,
    `CREATE INDEX IF NOT EXISTS idx_privacy_requests_status ON privacy_requests (status, received_at)`,
  ];

  for (const stmt of statements) {
    await sql.query(stmt);
  }

  // Verification query
  const cols = await sql.query(`
    SELECT table_name, column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND (
        (table_name = 'projects' AND column_name IN ('thumbnail_media_id','lifecycle_status','service_category','client_permission_confirmed'))
        OR (table_name = 'inquiries' AND column_name IN ('is_spam','legal_hold','retention_exempt_reason','last_contacted_at','policy_version','policy_accepted_at'))
        OR (table_name = 'client_projects' AND column_name IN ('policy_version','agreement_accepted_at','advance_invoice_ref','final_invoice_ref'))
        OR (table_name = 'site_settings' AND column_name IN ('regional_pricing_json','legal_meta_json'))
        OR (table_name = 'services' AND column_name = 'service_pillar')
      )
    ORDER BY table_name, column_name
  `);

  const tables = await sql.query(`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name IN ('faqs', 'privacy_requests')
    ORDER BY table_name
  `);

  console.log(`[migrate-2026] Verified ${cols.length}/17 additive columns and ${tables.length}/2 new tables.`);
  if (cols.length !== 17 || tables.length !== 2) {
    throw new Error(`Migration verification mismatch: cols=${cols.length}, tables=${tables.length}`);
  }
  console.log("[migrate-2026] SUCCESS.");
}

main().catch((err) => {
  console.error("[migrate-2026] Failed:", err);
  process.exit(1);
});
