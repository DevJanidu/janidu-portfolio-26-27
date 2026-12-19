import fs from "fs";
import { config } from "dotenv";
config({ path: ".env.local" });
import { getSql } from "../lib/db";

/**
 * Rollback helper for the 2026 portfolio & legal schema update.
 * Usage:
 *   npx tsx scripts/rollback-schema-2026.ts --restore-demo-statuses backups/db-backup-<ts>.json
 *   npx tsx scripts/rollback-schema-2026.ts --drop-additive-schema --confirm
 *
 * By default this script is non-destructive and prints what it would do unless --confirm is passed.
 */
async function main() {
  const args = process.argv.slice(2);
  const confirm = args.includes("--confirm");
  const sql = getSql();

  const restoreIdx = args.indexOf("--restore-demo-statuses");
  if (restoreIdx !== -1) {
    const backupFile = args[restoreIdx + 1];
    if (!backupFile || !fs.existsSync(backupFile)) {
      throw new Error("Please supply a valid backup JSON path after --restore-demo-statuses");
    }
    const backup = JSON.parse(fs.readFileSync(backupFile, "utf8"));
    const rows = (backup.tables?.projects || []) as Array<{ id: string; status: string; is_visible: boolean }>;
    console.log(`[rollback] Found ${rows.length} project rows in backup ${backupFile}.`);
    if (!confirm) {
      console.log("[rollback] Dry-run only. Re-run with --confirm to restore project status/visibility.");
      return;
    }
    for (const r of rows) {
      await sql.query(
        `UPDATE projects SET status = $1, is_visible = $2, updated_at = NOW() WHERE id = $3`,
        [r.status, r.is_visible, r.id]
      );
    }
    console.log(`[rollback] Restored status/visibility for ${rows.length} projects.`);
    return;
  }

  if (args.includes("--drop-additive-schema")) {
    const drops = [
      `DROP TABLE IF EXISTS privacy_requests`,
      `DROP TABLE IF EXISTS faqs`,
      `ALTER TABLE services DROP COLUMN IF EXISTS service_pillar`,
      `ALTER TABLE site_settings DROP COLUMN IF EXISTS legal_meta_json`,
      `ALTER TABLE site_settings DROP COLUMN IF EXISTS regional_pricing_json`,
      `ALTER TABLE client_projects DROP COLUMN IF EXISTS final_invoice_ref`,
      `ALTER TABLE client_projects DROP COLUMN IF EXISTS advance_invoice_ref`,
      `ALTER TABLE client_projects DROP COLUMN IF EXISTS agreement_accepted_at`,
      `ALTER TABLE client_projects DROP COLUMN IF EXISTS policy_version`,
      `ALTER TABLE inquiries DROP COLUMN IF EXISTS policy_accepted_at`,
      `ALTER TABLE inquiries DROP COLUMN IF EXISTS policy_version`,
      `ALTER TABLE inquiries DROP COLUMN IF EXISTS last_contacted_at`,
      `ALTER TABLE inquiries DROP COLUMN IF EXISTS retention_exempt_reason`,
      `ALTER TABLE inquiries DROP COLUMN IF EXISTS legal_hold`,
      `ALTER TABLE inquiries DROP COLUMN IF EXISTS is_spam`,
      `ALTER TABLE projects DROP COLUMN IF EXISTS client_permission_confirmed`,
      `ALTER TABLE projects DROP COLUMN IF EXISTS service_category`,
      `ALTER TABLE projects DROP COLUMN IF EXISTS lifecycle_status`,
      `ALTER TABLE projects DROP COLUMN IF EXISTS thumbnail_media_id`,
    ];
    if (!confirm) {
      console.log("[rollback] Dry-run only. Would execute:\n" + drops.join(";\n"));
      return;
    }
    for (const d of drops) {
      await sql.query(d);
    }
    console.log("[rollback] Additive schema columns and tables removed.");
    return;
  }

  console.log("Specify --restore-demo-statuses <backup.json> [--confirm] or --drop-additive-schema [--confirm]");
}

main().catch((err) => {
  console.error("[rollback] Failed:", err);
  process.exit(1);
});
