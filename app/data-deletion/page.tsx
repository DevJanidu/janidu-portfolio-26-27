import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle, Clock, ShieldAlert, Trash2 } from "lucide-react";
import { CURRENT_POLICY_DATE_LABEL, CURRENT_POLICY_VERSION, profile } from "@/lib/data";
import { PrivacyRequestForm } from "@/components/privacy-request-form";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Data Deletion & Privacy Requests",
  description:
    "How to request access, correction, objection, or deletion of personal data held by JaniduDev Studio (janidudev.com).",
  path: "/data-deletion",
});

export default function DataDeletionPage() {
  return (
    <article className="min-h-screen bg-[#FAF9F6] pt-28 pb-24">
      <div className="container max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="size-4" />
          Back to Home
        </Link>

        <header className="border-b border-border pb-8">
          <p className="section-label">Privacy Rights &amp; Retention</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            Data Deletion &amp; Privacy Requests
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {CURRENT_POLICY_DATE_LABEL} · Version {CURRENT_POLICY_VERSION} · {profile.publicName} (janidudev.com)
          </p>
        </header>

        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-foreground/90">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Trash2 className="size-5 text-rose-600" />
              1. Request Deletion, Access, Correction, or Objection
            </h2>
            <p className="text-muted-foreground">
              If you submitted a website enquiry, left a review, or messaged{" "}
              <strong>{profile.publicName}</strong> by email or WhatsApp, you can request access to,
              correction of, objection to, or deletion of your personal data using the form below or by
              emailing{" "}
              <a href={`mailto:${profile.email}?subject=Privacy%20Data%20Request`} className="font-medium text-primary hover:underline">
                {profile.email}
              </a>
              .
            </p>
            <PrivacyRequestForm />
          </section>

          <section className="space-y-3 rounded-2xl border border-border bg-white p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Clock className="size-5 text-primary" />
              2. Verification &amp; Processing Timeline
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Identity verification:</strong> To prevent unauthorized deletion or disclosure,
                we verify your identity proportionately (for example, confirming from the same email
                address or WhatsApp number used originally) before acting on a request.
              </li>
              <li>
                <strong>Target timeline:</strong> We aim to process verified requests within{" "}
                <strong>30 days</strong>, subject to any shorter applicable legal deadline or lawful
                reason for extension, and will confirm the outcome by email.
              </li>
              <li>
                <strong>Minimal audit log:</strong> When a request is fulfilled, we retain only a minimal
                compliance audit record (request type, date, masked contact hint, and outcome) without
                keeping unnecessary deleted personal message content.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <CheckCircle className="size-5 text-emerald-600" />
              3. What Happens to Live Records, Logs, Backups &amp; Providers
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Live database &amp; caches:</strong> Eligible enquiry records, non-published
                draft notes, or review contact details in our Neon Postgres database and Upstash Redis
                cache are removed upon verification.
              </li>
              <li>
                <strong>Automatic retention rules:</strong> Spam/invalid enquiries are scheduled for
                removal after <strong>30 days</strong>, and genuine dormant enquiries that never become a
                project are scheduled for removal after <strong>90 days</strong> from last meaningful
                contact, always excluding active clients, ongoing/paused projects, invoices, agreements,
                and legal holds.
              </li>
              <li>
                <strong>Honest caveats on logs, backups &amp; third-party systems:</strong> Server
                security logs, email relay delivery logs (Resend/SMTP), WhatsApp platform copies, and
                automated rolling database backups follow provider expiration cycles and cannot always be
                purged instantaneously. If a database backup must be restored, reasonable safeguards are
                used to avoid re-exposing previously deleted records where feasible.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <ShieldAlert className="size-5 text-amber-600" />
              4. Records That May Need to Be Retained
            </h2>
            <p className="text-muted-foreground">
              Where a project moved forward into a paid engagement, finalized agreements, invoices,
              payment receipts, and records required for accounting, tax compliance, or active dispute
              resolution may be retained for the applicable statutory period rather than deleted
              immediately. If any portion of your data must be retained, we will explain why in our
              written response.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy-policy" className="font-medium text-primary hover:underline">Privacy Policy →</Link>
            <Link href="/terms" className="font-medium text-muted-foreground hover:text-foreground hover:underline">Terms of Service →</Link>
            <Link href="/refund-policy" className="font-medium text-muted-foreground hover:text-foreground hover:underline">Refund Policy →</Link>
          </div>
          <Link href="/#contact" className="text-muted-foreground hover:text-foreground">Questions? Contact studio</Link>
        </div>
      </div>
    </article>
  );
}
