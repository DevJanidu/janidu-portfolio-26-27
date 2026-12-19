import fs from "fs";
import path from "path";
import { config } from "dotenv";
config({ path: ".env.local" });
import { getSql } from "../lib/db";

const TABLES = [
  "media_assets",
  "project_categories",
  "projects",
  "project_media",
  "reviews",
  "clients",
  "inquiries",
  "client_projects",
  "client_project_milestones",
  "website_sections",
  "services",
  "site_settings",
  "content_revisions",
] as const;

async function main() {
  const sql = getSql();
  const backupDir = path.join(process.cwd(), "backups");
  fs.mkdirSync(backupDir, { recursive: true });

  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const outPath = path.join(backupDir, `db-backup-${ts}.json`);

  const snapshot: Record<string, unknown[]> = {};
  const counts: Record<string, number> = {};

  for (const table of TABLES) {
    try {
      const rows = await sql.query(`SELECT * FROM "${table}"`);
      snapshot[table] = rows;
      counts[table] = rows.length;
    } catch (err) {
      console.warn(`[backup] Skipping table ${table}:`, err instanceof Error ? err.message : err);
      snapshot[table] = [];
      counts[table] = 0;
    }
  }

  fs.writeFileSync(
    outPath,
    JSON.stringify({ createdAt: new Date().toISOString(), counts, tables: snapshot }, null, 2),
    "utf8"
  );
  console.log("[backup] Saved pre-migration backup to:", outPath);
  console.log("[backup] Table row counts:", JSON.stringify(counts));
}

main().catch((err) => {
  console.error("[backup] Failed:", err);
  process.exit(1);
});
