import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText, ShieldAlert } from "lucide-react";
import { CURRENT_POLICY_DATE_LABEL, CURRENT_POLICY_VERSION, profile } from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service",
  description:
    "Commercial Terms of Service for JaniduDev Studio (janidudev.com), covering scope, 50/50 payments, revision limits, IP, 30-day warranty, and disputes.",
  path: "/terms",
});

export default function TermsOfServicePage() {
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
          <p className="section-label">Commercial Terms</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            Terms of Service
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {CURRENT_POLICY_DATE_LABEL} · Version {CURRENT_POLICY_VERSION} · Applies to {profile.publicName} (janidudev.com)
          </p>
        </header>

        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-foreground/90">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <FileText className="size-5 text-primary" />
              1. Who Operates This Website &amp; General Scope
            </h2>
            <p>
              <strong>janidudev.com</strong> and services marketed under <strong>{profile.publicName}</strong>{" "}
              are operated by <strong>{profile.name}</strong>, an independent solo freelance web developer
              based in Kandy, Sri Lanka (not currently a registered company or multi-employee agency).
              Services include Website Development, Business Software Solutions, Creative Services, and
              separately quoted Hosting &amp; Maintenance.
            </p>
            <p>
              These public terms provide general information. Project-specific deliverables, milestones,
              prices, currencies, and acceptance terms are confirmed in your individual written proposal
              and service agreement. Explicit written acceptance of your proposal and applicable policies
              is required before custom work begins.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              2. Proposals, Scope, Client Responsibilities &amp; Timelines
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Agreed scope only:</strong> Work is delivered strictly according to the accepted
                written proposal. No personalized free demos or custom speculative builds are produced
                prior to written agreement and confirmed advance payment.
              </li>
              <li>
                <strong>Estimated timelines:</strong> Delivery dates are good-faith estimates dependent on
                timely client content, branding, approvals, access, and milestone payments.
              </li>
              <li>
                <strong>Client responsibilities:</strong> You are responsible for supplying accurate
                business information and confirming you hold permission to use all logos, text, images,
                and materials you provide.
              </li>
              <li>
                <strong>Out-of-scope changes:</strong> Extra pages, new integrations, additional modules,
                or substantial design changes require a separate written quotation and explicit approval
                before work begins.
              </li>
              <li>
                <strong>No unrealistic guarantees:</strong> {profile.publicName} does not guarantee search
                engine rankings, sales volume, uninterrupted third-party uptime, or features not listed in
                your written agreement.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              3. Payments, Invoices, Receipts &amp; Third-Party Costs
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>50/50 payment structure:</strong> Standard development projects require a{" "}
                <strong>50% advance payment</strong> before personalized design and development begin,
                and the remaining <strong>50% balance</strong> before public launch and handover.
              </li>
              <li>
                <strong>Invoices vs. receipts:</strong> An invoice requests payment; a receipt confirms
                payment once verified. Remaining balance invoices are due within <strong>7 calendar days</strong>{" "}
                of issue unless a different date is mutually agreed in writing.
              </li>
              <li>
                <strong>Overdue balances (no late penalty):</strong> Under current policy, no late-payment
                penalty fee is charged. Instead, active project work, launch, or handover may be paused
                with clear communication until agreed payments are received.
              </li>
              <li>
                <strong>Payment methods &amp; currency:</strong> Local payments in Sri Lanka are accepted
                via bank transfer. International payment collection options (such as bank transfer or
                verified international providers) are confirmed in writing only once verified for your
                market. Invoices are payable in the agreed currency; any applicable bank transfer or
                foreign-exchange fees are disclosed before payment and covered so the invoiced amount is
                received, subject to applicable law.
              </li>
              <li>
                <strong>Separate third-party expenses:</strong> Domain registration, cloud hosting,
                business email, third-party software subscriptions, paid APIs, and ongoing maintenance
                are disclosed and billed separately—never imposed as hidden fees.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              4. Revisions, Feedback Window &amp; Paused Projects
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Included revision rounds:</strong> Single Page includes <strong>1 revision round</strong>;
                Business Website includes <strong>2 revision rounds</strong>; Premium Website includes{" "}
                <strong>3 revision rounds</strong>; Custom / Full Systems specify revision limits in the
                written agreement.
              </li>
              <li>
                <strong>What counts as a round:</strong> One consolidated list of reasonable in-scope
                refinements (not a complete redesign). You have <strong>7 calendar days</strong> to review
                a private preview and provide consolidated feedback unless otherwise agreed.
              </li>
              <li>
                <strong>Defects excluded from limits:</strong> Fixing developer-caused bugs or missing
                agreed deliverables never counts against your revision rounds.
              </li>
              <li>
                <strong>14-day pause rule:</strong> If essential content, access, or feedback remains
                missing for <strong>14 calendar days</strong>, we will notify you and pause the project.
                When you resume, a revised schedule is confirmed based on current availability. Silence is
                never treated as final approval, websites are not launched automatically without your
                confirmation, and pausing a project never automatically forfeits your deposit.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              5. Ownership, Intellectual Property &amp; Source-Code Handover
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Client-owned assets:</strong> Your business copy, trademarks, photography, domain
                registration (arranged in your own control where feasible and agreed), and customer data
                always remain yours. Client-owned domains or data are never withheld as leverage.
              </li>
              <li>
                <strong>Rights upon full payment:</strong> Once the agreed fee is paid in full, you
                receive the agreed rights to use the completed website or deliverables, subject to
                applicable third-party open-source/commercial licenses and your written agreement.
              </li>
              <li>
                <strong>Source-code handover:</strong> Full source-code repository handover is{" "}
                <strong>not included in standard packages</strong>. If source-code handover is required,
                it must be expressly agreed in writing with a clear deliverable arrangement before the
                project begins.
              </li>
              <li>
                <strong>Reusable components &amp; third-party software:</strong> Pre-existing reusable
                studio utilities, frameworks, and third-party libraries remain owned by their respective
                rightsholders.
              </li>
              <li>
                <strong>Portfolio permission:</strong> Real client business names, screenshots, and case
                studies are published only with explicit client permission. Confidential credentials or
                private business data are never shared publicly.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              6. Thirty-Day Warranty, Optional Hosting &amp; Maintenance
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>30-day after-launch warranty:</strong> From public launch, you receive{" "}
                <strong>30 calendar days</strong> of free bug fixes for studio-caused defects within the
                agreed scope, plus small reasonable text or typo adjustments. Substantial new features,
                extra pages, redesigns, or new integrations are quoted separately. This commercial warranty
                never limits mandatory statutory rights.
              </li>
              <li>
                <strong>Optional hosting &amp; maintenance:</strong> Ongoing hosting and maintenance are
                separate optional services governed by written renewal terms.
              </li>
              <li>
                <strong>Hosting renewal safeguards:</strong> Before any hosting renewal deadline, we send
                an advance reminder, provide a <strong>14-day grace period</strong> where feasible under
                provider terms, notify you prior to any suspension, and provide advance notice and a
                reasonable opportunity to obtain a backup/export of your client-owned data before any site
                data deletion (subject to provider terms and agreed migration assistance).
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              7. Cancellations, Refunds &amp; Portfolio Concepts
            </h2>
            <p className="text-muted-foreground">
              Cancellations and refunds are governed by our dedicated{" "}
              <Link href="/refund-policy" className="font-medium text-primary underline underline-offset-2">
                Refund &amp; Cancellation Policy (/refund-policy)
              </Link>
              , which calculates any pre-completion refund fairly from verified payments minus evidenced
              completed work. Any portfolio item labeled <em>&ldquo;Design Concept&rdquo;</em> on
              janidudev.com is an original studio demonstration—not a third-party client commission.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              8. Confidentiality, Third-Party Services, Liability &amp; Disputes
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Confidentiality &amp; force majeure:</strong> Both parties treat non-public
                project credentials and commercial information confidentially. Neither party is liable for
                delays caused by events outside reasonable control (such as major network outages or
                provider disruptions).
              </li>
              <li>
                <strong>Proportionate liability:</strong> {profile.publicName} is not responsible for
                outages or changes caused by independent third-party hosting, DNS, email, or API
                providers, or unauthorized edits by third parties. Where permitted by applicable law,
                liability for a project is proportionate to the fees paid for that project; nothing here
                excludes liability where the law does not permit exclusion.
              </li>
              <li>
                <strong>Complaints &amp; governing law:</strong> Please raise any complaint in writing at{" "}
                <a href={`mailto:${profile.email}`} className="text-primary hover:underline">{profile.email}</a>.
                We aim to discuss and pursue a fair written resolution within <strong>14 days</strong>. If
                unresolved, parties may consider mutually agreed mediation or an appropriate lawful
                process. Sri Lankan law is the intended starting point for commercial agreements, subject
                to applicable mandatory consumer or local protections in your jurisdiction.
              </li>
            </ul>
          </section>

          <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs text-amber-950 flex gap-2.5">
            <ShieldAlert className="size-4 shrink-0 mt-0.5 text-amber-700" />
            <p>
              <strong>Draft Notice:</strong> These terms are prepared as a plain-English commercial draft
              for {profile.publicName} and remain subject to owner sign-off and review by a qualified Sri
              Lankan lawyer and accountant prior to final legal publication.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/refund-policy" className="font-medium text-primary hover:underline">Refund Policy →</Link>
            <Link href="/privacy-policy" className="font-medium text-muted-foreground hover:text-foreground hover:underline">Privacy Policy →</Link>
            <Link href="/data-deletion" className="font-medium text-muted-foreground hover:text-foreground hover:underline">Data Deletion →</Link>
          </div>
          <Link href="/#contact" className="text-muted-foreground hover:text-foreground">Questions? Contact studio</Link>
        </div>
      </div>
    </article>
  );
}
