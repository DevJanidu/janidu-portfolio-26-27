import { config } from "dotenv";
config({ path: ".env.local" });
import { getSql } from "../lib/db";

const SEEDED_DEMO_IDS = [
  "prj_milan-marble",
  "prj_lucia-atelier",
  "prj_swiss-classic",
  "prj_sf-nail-spa",
  "prj_salon-eclat",
  "prj_havelock-law-firm",
  "prj_sage-blossom",
  "prj_obsidian-noir",
  "prj_zen-tokyo",
  "prj_sol-terracotta",
  "prj_aura-wellness",
  "prj_ivory-champagne",
  "prj_golden-white",
  "prj_clean-white-black",
];

async function main() {
  const sql = getSql();
  const before = await sql.query(
    `SELECT id, title, slug, status, is_visible, deleted_at FROM projects WHERE id = ANY($1) ORDER BY display_order ASC`,
    [SEEDED_DEMO_IDS]
  );
  console.log(`[unpublish-demos] Matched ${before.length} of ${SEEDED_DEMO_IDS.length} seeded demo rows.`);
  for (const row of before) {
    console.log(`  - ${row.id} (${row.title}) [was status=${row.status}, is_visible=${row.is_visible}]`);
  }

  // Option B: Unpublish by moving to Draft + is_visible = false. NEVER delete records.
  await sql.query(
    `UPDATE projects
     SET status = 'draft', is_visible = false, updated_at = NOW()
     WHERE id = ANY($1) AND deleted_at IS NULL`,
    [SEEDED_DEMO_IDS]
  );

  const after = await sql.query(
    `SELECT
      count(*)::int AS total_active,
      count(*) FILTER (WHERE status = 'published' AND is_visible = true)::int AS published_public,
      count(*) FILTER (WHERE status = 'draft')::int AS draft_count
     FROM projects WHERE deleted_at IS NULL`
  );
  console.log("[unpublish-demos] Post-update summary:", JSON.stringify(after[0]));
}

main().catch((err) => {
  console.error("[unpublish-demos] Failed:", err);
  process.exit(1);
});
