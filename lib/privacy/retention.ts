import { getSql, isDatabaseConfigured } from "@/lib/db";

export const SPAM_RETENTION_DAYS = 30;
export const DORMANT_PROSPECT_RETENTION_DAYS = 90;

export interface RetentionCandidateInput {
  id: string;
  isSpam: boolean;
  status: string;
  legalHold: boolean;
  retentionExemptReason?: string | null;
  convertedClientId?: string | null;
  hasLinkedClientRecord?: boolean;
  hasLinkedProjectOrInvoice?: boolean;
  createdAt: Date;
  lastContactedAt?: Date | null;
  updatedAt?: Date | null;
}

export type RetentionEligibility =
  | { eligible: true; rule: "spam_30d" | "dormant_90d" }
  | { eligible: false; reason: string };

/**
 * Pure deterministic eligibility evaluator used by unit tests and aligned 1:1
 * with the transactional SQL predicates below.
 *
 * Universal exclusions apply to EVERY rule INCLUDING spam retention:
 * - legalHold === true
 * - retentionExemptReason is non-empty
 * - convertedClientId is set
 * - hasLinkedClientRecord === true
 * - hasLinkedProjectOrInvoice === true
 */
export function evaluateEnquiryRetentionEligibility(
  row: RetentionCandidateInput,
  now: Date = new Date()
): RetentionEligibility {
  if (row.legalHold) {
    return { eligible: false, reason: "legal_hold" };
  }
  if (row.retentionExemptReason && row.retentionExemptReason.trim().length > 0) {
    return { eligible: false, reason: "retention_exempt" };
  }
  if (row.convertedClientId) {
    return { eligible: false, reason: "converted_client" };
  }
  if (row.hasLinkedClientRecord) {
    return { eligible: false, reason: "linked_client" };
  }
  if (row.hasLinkedProjectOrInvoice) {
    return { eligible: false, reason: "linked_project_or_invoice" };
  }

  const msPerDay = 24 * 60 * 60 * 1000;

  if (row.isSpam) {
    const ageDays = (now.getTime() - row.createdAt.getTime()) / msPerDay;
    if (ageDays >= SPAM_RETENTION_DAYS) {
      return { eligible: true, rule: "spam_30d" };
    }
    return { eligible: false, reason: "spam_within_30d_window" };
  }

  // Genuine enquiries: never auto-delete active/confirmed/discussing enquiries
  if (row.status === "discussing" || row.status === "confirmed") {
    return { eligible: false, reason: "active_enquiry_status" };
  }

  const lastActivity = row.lastContactedAt || row.updatedAt || row.createdAt;
  const dormantDays = (now.getTime() - lastActivity.getTime()) / msPerDay;
  if (dormantDays >= DORMANT_PROSPECT_RETENTION_DAYS) {
    return { eligible: true, rule: "dormant_90d" };
  }
  return { eligible: false, reason: "within_90d_window" };
}

export function isRetentionEnforcementEnabled(): boolean {
  return process.env.RETENTION_ENFORCEMENT_ENABLED === "true";
}

export interface RetentionRunReport {
  mode: "dry_run" | "execute";
  enforcementEnvEnabled: boolean;
  enforced: boolean;
  blockedReason?: string;
  evaluatedAt: string;
  eligibleSpamCount: number;
  eligibleDormantCount: number;
  excludedLegalHoldCount: number;
  excludedLinkedOrActiveCount: number;
  deletedCount: number;
  sampleEligibleIds: string[];
}

/**
 * Runs an idempotent, race-safe enquiry retention evaluation or guarded batch deletion.
 * - Never returns PII (names, emails, messages) in the report.
 * - Defaults to dry_run; execute is blocked unless RETENTION_ENFORCEMENT_ENABLED=true.
 */
export async function runEnquiryRetention(options: {
  mode?: "dry_run" | "execute";
  batchSize?: number;
} = {}): Promise<RetentionRunReport> {
  const requestedMode = options.mode === "execute" ? "execute" : "dry_run";
  const enforcementEnvEnabled = isRetentionEnforcementEnabled();
  const batchSize = Math.min(Math.max(options.batchSize ?? 100, 1), 500);
  const evaluatedAt = new Date().toISOString();

  if (!isDatabaseConfigured()) {
    return {
      mode: requestedMode,
      enforcementEnvEnabled,
      enforced: false,
      blockedReason: "Database is not configured.",
      evaluatedAt,
      eligibleSpamCount: 0,
      eligibleDormantCount: 0,
      excludedLegalHoldCount: 0,
      excludedLinkedOrActiveCount: 0,
      deletedCount: 0,
      sampleEligibleIds: [],
    };
  }

  const sql = getSql();

  // Universal SQL exclusion predicate applied to BOTH spam and dormant rules
  const eligibleRows = (await sql.query(
    `
    SELECT
      i.id,
      i.is_spam
    FROM inquiries i
    WHERE i.legal_hold = FALSE
      AND (i.retention_exempt_reason IS NULL OR btrim(i.retention_exempt_reason) = '')
      AND i.converted_client_id IS NULL
      AND NOT EXISTS (
        SELECT 1 FROM clients c
        WHERE c.source_inquiry_id = i.id
           OR (c.email IS NOT NULL AND lower(c.email) = lower(i.email) AND c.deleted_at IS NULL)
      )
      AND NOT EXISTS (
        SELECT 1 FROM client_projects cp
        INNER JOIN clients c ON c.id = cp.client_id
        WHERE (c.source_inquiry_id = i.id OR (c.email IS NOT NULL AND lower(c.email) = lower(i.email)))
          AND (cp.deleted_at IS NULL OR cp.advance_invoice_ref IS NOT NULL OR cp.final_invoice_ref IS NOT NULL OR cp.deposit_paid = TRUE OR cp.final_paid = TRUE)
      )
      AND (
        (i.is_spam = TRUE AND i.created_at <= NOW() - INTERVAL '30 days')
        OR (
          i.is_spam = FALSE
          AND i.status NOT IN ('discussing', 'confirmed')
          AND COALESCE(i.last_contacted_at, i.updated_at, i.created_at) <= NOW() - INTERVAL '90 days'
        )
      )
    ORDER BY i.created_at ASC
    LIMIT $1
    `,
    [batchSize]
  )) as Array<{ id: string; is_spam: boolean }>;

  const exclusionStats = (await sql.query(`
    SELECT
      count(*) FILTER (WHERE legal_hold = TRUE)::int AS legal_hold_count,
      count(*) FILTER (WHERE converted_client_id IS NOT NULL OR status IN ('discussing', 'confirmed'))::int AS linked_or_active_count
    FROM inquiries
  `)) as Array<{ legal_hold_count: number; linked_or_active_count: number }>;

  const eligibleSpamCount = eligibleRows.filter((r) => r.is_spam).length;
  const eligibleDormantCount = eligibleRows.filter((r) => !r.is_spam).length;
  const sampleEligibleIds = eligibleRows.slice(0, 20).map((r) => r.id);

  if (requestedMode !== "execute") {
    return {
      mode: "dry_run",
      enforcementEnvEnabled,
      enforced: false,
      evaluatedAt,
      eligibleSpamCount,
      eligibleDormantCount,
      excludedLegalHoldCount: exclusionStats[0]?.legal_hold_count ?? 0,
      excludedLinkedOrActiveCount: exclusionStats[0]?.linked_or_active_count ?? 0,
      deletedCount: 0,
      sampleEligibleIds,
    };
  }

  if (!enforcementEnvEnabled) {
    return {
      mode: "execute",
      enforcementEnvEnabled: false,
      enforced: false,
      blockedReason:
        "Destructive retention enforcement is disabled (set RETENTION_ENFORCEMENT_ENABLED=true only after owner approval of dry-run results).",
      evaluatedAt,
      eligibleSpamCount,
      eligibleDormantCount,
      excludedLegalHoldCount: exclusionStats[0]?.legal_hold_count ?? 0,
      excludedLinkedOrActiveCount: exclusionStats[0]?.linked_or_active_count ?? 0,
      deletedCount: 0,
      sampleEligibleIds,
    };
  }

  if (eligibleRows.length === 0) {
    return {
      mode: "execute",
      enforcementEnvEnabled: true,
      enforced: true,
      evaluatedAt,
      eligibleSpamCount: 0,
      eligibleDormantCount: 0,
      excludedLegalHoldCount: exclusionStats[0]?.legal_hold_count ?? 0,
      excludedLinkedOrActiveCount: exclusionStats[0]?.linked_or_active_count ?? 0,
      deletedCount: 0,
      sampleEligibleIds: [],
    };
  }

  // Re-check every single eligibility & exclusion condition atomically inside the DELETE statement
  // so concurrent client conversion, new contact activity, or legal holds can NEVER be deleted!
  const candidateIds = eligibleRows.map((r) => r.id);
  const deleted = (await sql.query(
    `
    DELETE FROM inquiries i
    WHERE i.id = ANY($1)
      AND i.legal_hold = FALSE
      AND (i.retention_exempt_reason IS NULL OR btrim(i.retention_exempt_reason) = '')
      AND i.converted_client_id IS NULL
      AND NOT EXISTS (
        SELECT 1 FROM clients c
        WHERE c.source_inquiry_id = i.id
           OR (c.email IS NOT NULL AND lower(c.email) = lower(i.email) AND c.deleted_at IS NULL)
      )
      AND NOT EXISTS (
        SELECT 1 FROM client_projects cp
        INNER JOIN clients c ON c.id = cp.client_id
        WHERE (c.source_inquiry_id = i.id OR (c.email IS NOT NULL AND lower(c.email) = lower(i.email)))
          AND (cp.deleted_at IS NULL OR cp.advance_invoice_ref IS NOT NULL OR cp.final_invoice_ref IS NOT NULL OR cp.deposit_paid = TRUE OR cp.final_paid = TRUE)
      )
      AND (
        (i.is_spam = TRUE AND i.created_at <= NOW() - INTERVAL '30 days')
        OR (
          i.is_spam = FALSE
          AND i.status NOT IN ('discussing', 'confirmed')
          AND COALESCE(i.last_contacted_at, i.updated_at, i.created_at) <= NOW() - INTERVAL '90 days'
        )
      )
    RETURNING i.id
    `,
    [candidateIds]
  )) as Array<{ id: string }>;

  return {
    mode: "execute",
    enforcementEnvEnabled: true,
    enforced: true,
    evaluatedAt,
    eligibleSpamCount,
    eligibleDormantCount,
    excludedLegalHoldCount: exclusionStats[0]?.legal_hold_count ?? 0,
    excludedLinkedOrActiveCount: exclusionStats[0]?.linked_or_active_count ?? 0,
    deletedCount: deleted.length,
    sampleEligibleIds: deleted.slice(0, 20).map((r) => r.id),
  };
}
