import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Trash2, Mail, MessageSquare, CheckCircle, Clock, ShieldAlert } from "lucide-react";
import { profile, siteUrl } from "@/lib/data";

export const metadata: Metadata = {
  title: "User Data Deletion Instructions",
  description:
    "Official user data deletion instructions for Meta WhatsApp Cloud API and Janidu Dev (janidudev.com). Learn how to request permanent removal of your personal information.",
  alternates: { canonical: `${siteUrl}/data-deletion` },
};

const LAST_UPDATED = "November 29, 2026";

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
          <p className="section-label">Meta Platform Compliance</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            User Data Deletion Instructions
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Last updated: {LAST_UPDATED} · Official instructions for {profile.publicName} (janidudev.com) &amp; Meta WhatsApp Cloud API
          </p>
        </header>

        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-foreground/90">
          {/* Overview */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Trash2 className="size-5 text-rose-600" />
              1. Overview
            </h2>
            <p>
              In accordance with Meta Platform Terms, the Meta WhatsApp Cloud API data policy, and global privacy standards
              (including GDPR, CCPA, and international data protection laws), <strong>{profile.publicName}</strong> provides
              clear, immediate mechanisms for users to request the complete deletion of their personal data.
            </p>
            <p>
              If you have interacted with us via our website (<strong>janidudev.com</strong>), submitted an inquiry, or chatted
              with our official WhatsApp Business account, you may request that all your identifiable information and conversation
              history be permanently erased from our systems.
            </p>
          </section>

          {/* How to Request Deletion */}
          <section className="space-y-4 rounded-2xl border border-blue-200/60 bg-blue-50/40 p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <MessageSquare className="size-5 text-blue-600" />
              2. How to Request Deletion (Step-by-Step)
            </h2>
            <p>
              You can request data deletion using either of the following straightforward methods:
            </p>

            <div className="space-y-4 pt-1">
              {/* Method A */}
              <div className="rounded-xl border border-blue-200 bg-white p-4 space-y-2">
                <p className="font-semibold text-foreground flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    A
                  </span>
                  Via WhatsApp (Fastest)
                </p>
                <ol className="list-decimal pl-5 space-y-1.5 text-sm text-muted-foreground">
                  <li>
                    Open your WhatsApp conversation with our official number:{" "}
                    <a href={profile.whatsappHref} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                      {profile.whatsapp}
                    </a>
                  </li>
                  <li>
                    Send a message containing: <strong className="text-foreground">"DELETE MY DATA"</strong> or{" "}
                    <strong className="text-foreground">"STOP"</strong>
                  </li>
                  <li>
                    Our system or support team will acknowledge your request, initiate deletion, and confirm removal within 24 to 48 hours.
                  </li>
                </ol>
              </div>

              {/* Method B */}
              <div className="rounded-xl border border-blue-200 bg-white p-4 space-y-2">
                <p className="font-semibold text-foreground flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    B
                  </span>
                  Via Email Request
                </p>
                <ol className="list-decimal pl-5 space-y-1.5 text-sm text-muted-foreground">
                  <li>
                    Compose an email to our official privacy address:{" "}
                    <a href={`mailto:${profile.email}?subject=Meta%20WhatsApp%20Data%20Deletion%20Request`} className="font-medium text-primary hover:underline">
                      {profile.email}
                    </a>
                  </li>
                  <li>
                    Use the subject line: <strong className="text-foreground">"Data Deletion Request - WhatsApp / Website"</strong>
                  </li>
                  <li>
                    Include your WhatsApp phone number (with international country code, e.g. +1, +44, +61, +94) or the email address used when contacting us.
                  </li>
                  <li>
                    We will process your request and issue a written deletion confirmation and reference code.
                  </li>
                </ol>
              </div>
            </div>
          </section>

          {/* What Data is Deleted */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <CheckCircle className="size-5 text-emerald-600" />
              3. What Data Gets Permanently Deleted
            </h2>
            <p>
              Once your deletion request is verified and processed, we permanently purge:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>WhatsApp User Identifiers:</strong> Your phone number, WhatsApp User ID (WAID), and profile username.
              </li>
              <li>
                <strong>Message Transcripts &amp; Attachments:</strong> Inbound and outbound message text, photos, PDFs, briefs, and voice notes.
              </li>
              <li>
                <strong>Website Form Submissions:</strong> Contact form entries, project inquiries, and draft client notes.
              </li>
              <li>
                <strong>Cached Records:</strong> Upstash Redis cache keys and temporary webhook event delivery payloads.
              </li>
            </ul>
          </section>

          {/* Processing Timeline */}
          <section className="space-y-3 rounded-2xl border border-border bg-white p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Clock className="size-5 text-primary" />
              4. Processing Timeline &amp; Confirmation Reference
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Initial Acknowledgment:</strong> Requests submitted via email or WhatsApp are acknowledged within 1 business day.
              </li>
              <li>
                <strong>Execution Window:</strong> Data is permanently erased from active databases and application caches within <strong>24 to 48 hours</strong>, well within Meta's mandatory 30-day compliance window.
              </li>
              <li>
                <strong>Tracking Confirmation:</strong> Requesters receive an email or WhatsApp confirmation receipt containing a unique deletion reference identifier (e.g. <code>DEL-XXXX-YYYY</code>) confirming the purge.
              </li>
            </ul>
          </section>

          {/* Retention Exceptions */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <ShieldAlert className="size-5 text-amber-600" />
              5. Statutory Record-Keeping Exceptions
            </h2>
            <p className="text-muted-foreground">
              Under applicable statutory accounting and tax regulations, finalized commercial tax invoices, executed legal contracts,
              and banking transaction records for paid services must be retained for up to 5 years for audit compliance. Such records
              are stored separately in restricted-access archives and are never used for marketing, automated communication, or ongoing profiling.
            </p>
          </section>

          {/* Contact Information */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              6. Contact for Privacy Inquiries
            </h2>
            <p>
              For any questions regarding data deletion or our data governance practices, contact us directly:
            </p>
            <div className="rounded-xl border border-border bg-white p-4 space-y-1.5 text-sm">
              <p>
                <strong>Data Protection Officer:</strong> {profile.publicName} ({profile.name})
              </p>
              <p>
                <strong>Email:</strong>{" "}
                <a href={`mailto:${profile.email}`} className="text-primary hover:underline">
                  {profile.email}
                </a>
              </p>
              <p>
                <strong>WhatsApp:</strong>{" "}
                <a href={profile.whatsappHref} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  {profile.whatsapp}
                </a>
              </p>
              <p>
                <strong>Official Website:</strong>{" "}
                <a href={siteUrl} className="text-primary hover:underline">
                  https://www.janidudev.com
                </a>
              </p>
            </div>
          </section>
        </div>

        {/* Footer Navigation */}
        <div className="mt-12 pt-8 border-t border-border flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy-policy" className="font-medium text-primary hover:underline">
              Privacy Policy →
            </Link>
            <Link href="/terms" className="font-medium text-muted-foreground hover:text-foreground hover:underline">
              Terms of Service →
            </Link>
          </div>
          <Link href="/#contact" className="text-muted-foreground hover:text-foreground">
            Have a question? Contact us
          </Link>
        </div>
      </div>
    </article>
  );
}
