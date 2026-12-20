import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { getSql } from "../lib/db";
import { invalidateCacheTags } from "../lib/cache/redis";

async function main() {
  const sql = getSql();
  await sql.query(
    `ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS snowfall_theme_enabled BOOLEAN NOT NULL DEFAULT TRUE;`
  );
  await invalidateCacheTags(["settings", "overview"]).catch(() => {});
  console.log("[migrate-snowfall-theme] Added snowfall_theme_enabled column (default TRUE).");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("[migrate-snowfall-theme FAILED]", err);
    process.exit(1);
  });