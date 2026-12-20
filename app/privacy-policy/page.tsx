import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Database, Mail, ShieldAlert, ShieldCheck, Trash2 } from "lucide-react";
import { CURRENT_POLICY_DATE_LABEL, CURRENT_POLICY_VERSION, profile } from "@/lib/data";
import { getPublicSiteSettings } from "@/lib/cms/queries";
import { formatWhatsappHref } from "@/lib/utils";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How JaniduDev Studio (janidudev.com) collects, uses, retains, and protects personal data based on our verified website and infrastructure inventory.",
  path: "/privacy-policy",
});

export default async function PrivacyPolicyPage() {
  const siteSettings = await getPublicSiteSettings();
  const whatsapp = siteSettings?.publicWhatsapp?.trim() || profile.whatsapp;
  const whatsappHref = formatWhatsappHref(whatsapp) || profile.whatsappHref;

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
          <p className="section-label">Privacy &amp; Data Protection</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {CURRENT_POLICY_DATE_LABEL} · Version {CURRENT_POLICY_VERSION} · Applies to {profile.publicName} (janidudev.com)
          </p>
        </header>

        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-foreground/90">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <ShieldCheck className="size-5 text-primary" />
              1. Who Operates This Site &amp; Privacy Contact
            </h2>
            <p>
              This website (<strong>https://www.janidudev.com</strong>) is operated by{" "}
              <strong>{profile.name}</strong> trading as <strong>{profile.publicName}</strong>, an
              independent solo freelance web developer based in Kandy, Sri Lanka. For any privacy
              question or request, email{" "}
              <a href={`mailto:${profile.email}`} className="font-medium text-primary hover:underline">
                {profile.email}
              </a>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              2. Categories of Data We Collect &amp; Why
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Project Enquiries:</strong> Name, email address, business name, country,
                selected design/package reference, project message, and policy version timestamp, used
                solely to reply to your enquiry, prepare written quotations, and manage prospective or
                active client projects. Submitting an enquiry does <strong>not</strong> subscribe you to
                marketing emails.
              </li>
              <li>
                <strong>Direct Email &amp; WhatsApp Conversations:</strong> If you contact us via email
                or WhatsApp ({whatsapp}), we receive your contact details, messages, and any
                files you share in order to communicate about your project.
              </li>
              <li>
                <strong>Client Reviews:</strong> When you submit a review on{" "}
                <Link href="/reviews" className="text-primary underline underline-offset-2">/reviews</Link>,
                we collect your name, optional business name, country, project name, rating, comment,
                display permission confirmation, and a private email address for verification. Your
                private email is never displayed publicly.
              </li>
              <li>
                <strong>Regional Display Preference &amp; Basic Technical Telemetry:</strong> To suggest
                relevant regional pricing currencies (LK, AU, US, GB), our server may read the
                country-level edge header (<code>x-vercel-ip-country</code>) provided by Vercel without
                collecting precise GPS location. We also record lightweight non-personal event metrics
                (such as page path and country code) and standard server/security logs to prevent abuse
                and maintain reliability.
              </li>
              <li>
                <strong>Project &amp; Payment Records (Clients Only):</strong> For accepted projects, we
                keep written proposals, agreement acceptance records, invoices, payment verification
                receipts, and project handover communications.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              3. Controller vs. Processor Role (Client Software Systems)
            </h2>
            <p className="text-muted-foreground">
              For enquiries, reviews, and communications on <strong>janidudev.com</strong>,{" "}
              {profile.publicName} acts as the data controller deciding how that information is used.
              When {profile.publicName} builds or maintains a website or business management system
              (such as a booking dashboard or CRM) on a client&apos;s instructions, the client remains
              responsible for their own end-customers&apos; data and privacy notices. Client customer
              data is never used for {profile.publicName}&apos;s marketing and is governed by
              project-specific data-handling terms where applicable.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Database className="size-5 text-primary" />
              4. Verified Infrastructure &amp; Third-Party Service Providers
            </h2>
            <p className="text-muted-foreground">
              We do not sell personal data or run third-party ad tracking networks. Based on our
              verified application stack, data may be processed by these service providers as required
              to operate the website:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Vercel Inc.:</strong> Website hosting, edge network routing, TLS encryption, and
                country-level edge header detection (<code>x-vercel-ip-country</code>).
              </li>
              <li>
                <strong>Neon Inc.:</strong> Managed PostgreSQL database and S3-compatible media storage
                for enquiries, reviews, portfolio content, and uploaded media.
              </li>
              <li>
                <strong>Upstash Inc.:</strong> Redis caching and rate-limiting defense.
              </li>
              <li>
                <strong>Resend Inc. &amp; Private Email SMTP (Namecheap):</strong> Transactional email
                delivery for enquiry notifications, acknowledgements, and admin security emails.
              </li>
              <li>
                <strong>Google Translate (on user click only):</strong> If you manually click the{" "}
                &ldquo;Translate&rdquo; button on a non-English client review, that review text is sent to
                Google&apos;s translation endpoint to return an English translation.
              </li>
              <li>
                <strong>Meta / WhatsApp (only if initiated by you):</strong> Only applies when you
                voluntarily message our WhatsApp number.
              </li>
            </ul>
            <p className="text-sm text-muted-foreground">
              Because our infrastructure providers operate cloud servers internationally, your data may
              be transferred across borders in accordance with each provider&apos;s security and data
              processing safeguards.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              5. Cookies, Local Storage &amp; Optional Analytics
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Essential cookies &amp; local storage:</strong> Browser storage is used for
                essential interface preferences such as remembering your selected regional pricing market
                or dismissed announcement banner. Authentication cookies are strictly limited to
                administrator sign-in.
              </li>
              <li>
                <strong>Optional third-party analytics:</strong> Google Analytics is not loaded unless
                configured and explicitly permitted. If optional analytics is enabled in the future, it
                will remain off unless you opt in, and all core website features work normally if
                declined.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              6. Data Retention &amp; Security Practices
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Spam / fake / invalid enquiries:</strong> Scheduled for deletion after{" "}
                <strong>30 days</strong> (unless subject to an active legal hold or linked to an active
                client/project/invoice record).
              </li>
              <li>
                <strong>Genuine dormant enquiries (never converted to a project):</strong> Scheduled for
                deletion after <strong>90 days</strong> from the last meaningful contact (excluding
                active enquiries, accepted clients, ongoing/paused projects, invoices, agreements, or
                legal holds).
              </li>
              <li>
                <strong>Active client contracts, invoices &amp; accounting records:</strong> Retained
                separately for the duration of the engagement and any required statutory accounting or
                dispute-resolution period (subject to owner &amp; Sri Lankan accounting review).
              </li>
              <li>
                <strong>Logs &amp; backups:</strong> Infrastructure logs and automated database backups
                expire on provider schedules and cannot always be erased instantaneously from rolling
                backups; if a backup is restored, reasonable steps are taken to avoid resurrecting
                deleted records where feasible.
              </li>
              <li>
                <strong>Security practices:</strong> We use HTTPS/TLS encryption in transit, server-side
                session verification with optional 2FA for admin access, parameterized database queries,
                and strict separation between public and draft data. No internet system can promise
                perfect security, and we review practices periodically.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Trash2 className="size-5 text-rose-600" />
              7. Your Privacy Rights &amp; Requests
            </h2>
            <p className="text-muted-foreground">
              Depending on where you are located and the applicable privacy laws (such as Sri Lanka&apos;s
              Personal Data Protection Act as commenced, or other applicable local frameworks), you may
              have rights to request access to, correction of, objection to, or deletion of personal data
              we hold about you. We verify requester identity proportionately before fulfilling requests
              and aim to respond within <strong>30 days</strong> (or any shorter applicable legal
              deadline).
            </p>
            <div className="pt-1">
              <Link
                href="/data-deletion"
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
              >
                Submit a Data Deletion or Privacy Rights Request (/data-deletion) →
              </Link>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Mail className="size-5 text-primary" />
              8. Privacy Contact
            </h2>
            <div className="rounded-xl border border-border bg-white p-4 space-y-1.5 text-sm">
              <p><strong>Operator:</strong> {profile.publicName} ({profile.name}, independent freelance developer)</p>
              <p><strong>Email:</strong> <a href={`mailto:${profile.email}`} className="text-primary hover:underline">{profile.email}</a></p>
              <p><strong>WhatsApp:</strong> <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{whatsapp}</a></p>
              <p><strong>Location:</strong> {profile.location}</p>
            </div>
          </section>

          <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs text-amber-950 flex gap-2.5">
            <ShieldAlert className="size-4 shrink-0 mt-0.5 text-amber-700" />
            <p>
              <strong>Review Notice:</strong> This policy reflects the verified technical architecture of
              janidudev.com and is prepared for owner and qualified legal review before final publication.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/terms" className="font-medium text-primary hover:underline">Terms of Service →</Link>
            <Link href="/refund-policy" className="font-medium text-muted-foreground hover:text-foreground hover:underline">Refund Policy →</Link>
            <Link href="/data-deletion" className="font-medium text-muted-foreground hover:text-foreground hover:underline">Data Deletion →</Link>
          </div>
          <Link href="/#contact" className="text-muted-foreground hover:text-foreground">Questions? Contact studio</Link>
        </div>
      </div>
    </article>
  );
}
