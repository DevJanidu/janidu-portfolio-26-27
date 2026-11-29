import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, MessageSquare, Bot, FileText, CheckCircle2 } from "lucide-react";
import { profile, siteUrl } from "@/lib/data";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Standard freelance web design, development, and WhatsApp business communication Terms of Service for Janidu Dev (janidudev.com).",
  alternates: { canonical: `${siteUrl}/terms` },
};

const LAST_UPDATED = "November 29, 2026";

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
          <p className="section-label">Compliance &amp; Legal</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            Terms of Service
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Last updated: {LAST_UPDATED} · Applies to {profile.publicName} (janidudev.com) &amp; client services
          </p>
        </header>

        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-foreground/90">
          {/* 1. Overview & Acceptance */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <FileText className="size-5 text-primary" />
              1. Overview &amp; Acceptance
            </h2>
            <p>
              These Terms of Service govern your use of <strong>janidudev.com</strong>, our client onboarding channels,
              and any freelance web design, web development, custom booking integrations, or maintenance services
              provided by <strong>{profile.publicName}</strong> (based in Kandy, Sri Lanka, working with business clients
              worldwide).
            </p>
            <p>
              By accessing this website, submitting an inquiry, messaging our official WhatsApp Business account, or commissioning
              a project, you agree to be bound by these terms.
            </p>
          </section>

          {/* 2. WhatsApp Communication & Acceptable Use */}
          <section className="space-y-3 rounded-2xl border border-blue-200/60 bg-blue-50/40 p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <MessageSquare className="size-5 text-blue-600" />
              2. WhatsApp Business &amp; Messaging Terms
            </h2>
            <p>
              We provide customer support, project intake, and status notifications through our official{" "}
              <strong>Meta WhatsApp Cloud API</strong> business channel ({profile.whatsapp}):
            </p>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Opt-In &amp; Initiation:</strong> You initiate communication with us voluntarily by sending a WhatsApp
                message, clicking our website WhatsApp button, or requesting WhatsApp updates in an inquiry form.
              </li>
              <li>
                <strong>Acceptable Messaging Conduct:</strong> You agree to use our WhatsApp channel only for legitimate business
                consultations, web project inquiries, and client support. Spamming, offensive language, abusive content, or automated
                bulk messaging to our number is strictly prohibited and will result in immediate blocking.
              </li>
              <li>
                <strong>Opt-Out &amp; Data Deletion:</strong> You may opt out of WhatsApp communications at any time simply by
                replying <em>"STOP"</em> or <em>"UNSUBSCRIBE"</em>. To have your chat history and number erased from our records,
                see our{" "}
                <Link href="/data-deletion" className="text-primary underline underline-offset-2">
                  Data Deletion Instructions (/data-deletion)
                </Link>
                .
              </li>
              <li>
                <strong>Carrier Rates:</strong> Standard mobile data or messaging charges from your cellular carrier or internet
                service provider may apply to your WhatsApp usage.
              </li>
            </ul>
          </section>

          {/* 3. AI-Assisted Communication Disclosure */}
          <section className="space-y-3 rounded-2xl border border-border bg-white p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Bot className="size-5 text-primary" />
              3. AI-Assisted Inquiries &amp; Non-Binding Estimates
            </h2>
            <p>
              We leverage AI-assisted tools to streamline project onboarding, clarify requirements, and answer common questions
              promptly:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Informational Purposes:</strong> Initial automated responses and AI-generated messages are provided solely
                for convenience, preliminary guidance, and project scoping.
              </li>
              <li>
                <strong>Non-Binding Estimates:</strong> AI-assisted conversations or automated estimates do not constitute a legally
                binding contract or guaranteed pricing. All official quotes, timelines, and commitments are confirmed in a formal written
                proposal prepared and approved personally by Janidu Dev.
              </li>
              <li>
                <strong>Human Escalation:</strong> You may request direct human assistance at any time during a conversation by
                stating <em>"Human agent"</em> or emailing{" "}
                <a href={`mailto:${profile.email}`} className="text-primary underline underline-offset-2">
                  {profile.email}
                </a>
                .
              </li>
            </ul>
          </section>

          {/* 4. Project Scope & Written Proposals */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              4. Project Scope &amp; Written Proposals
            </h2>
            <p>
              Every client project begins with a clear written scope outlining the exact deliverables, design milestones,
              timeline, pricing, and included revisions. Work begins once both parties confirm the scope in writing and the initial
              deposit is received. Any requested additions outside the agreed scope (such as extra templates, third-party API
              integrations, or substantive redesigns) will be quoted and agreed upon in writing prior to execution.
            </p>
          </section>

          {/* 5. Payments & Milestones */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              5. Payments &amp; Invoicing
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Standard 50/50 Milestone Structure:</strong> Projects typically require a <strong>50% upfront deposit</strong> to
                reserve scheduled development time and commence work, and a <strong>50% final milestone payment</strong> upon approval
                of the private staging preview before domain connection or final code handoff.
              </li>
              <li>
                <strong>Invoicing Currencies:</strong> Invoices are payable in USD, GBP, AUD, EUR, LKR, or other mutually agreed currencies
                via bank transfer, credit card, or approved international payment gateways.
              </li>
              <li>
                <strong>Third-Party Subscriptions:</strong> Costs for custom domain registrations, paid hosting tiers, third-party booking
                software, or paid APIs are paid directly by the client to the respective providers unless explicitly bundled in writing.
              </li>
            </ul>
          </section>

          {/* 6. Client Responsibilities & Timelines */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              6. Client Responsibilities &amp; Materials
            </h2>
            <p>
              Timely project completion requires cooperation and timely delivery of necessary business assets (such as logos,
              service lists, pricing menus, photography, and domain DNS access). If a project is placed on hold by the client for
              longer than 30 consecutive days without communication, delivery dates will be rescheduled based on subsequent availability.
            </p>
          </section>

          {/* 7. Revisions & Approval */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              7. Staging Previews &amp; Revisions
            </h2>
            <p>
              Before any public launch, you receive a private, password-protected staging link to inspect and test the website
              across desktop and mobile devices. Reasonable revisions within the agreed project scope are accommodated as specified
              in your written agreement. Once final approval and balance payment are completed, the website is transferred or launched
              live on your designated domain.
            </p>
          </section>

          {/* 8. Intellectual Property & Ownership */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              8. Intellectual Property &amp; Deliverables Ownership
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Client Assets:</strong> You retain complete ownership of all trademarks, business copy, photography, and brand
                materials provided for the project.
              </li>
              <li>
                <strong>Custom Deliverables:</strong> Upon receipt of full and final payment, ownership of the bespoke website design
                and custom code created specifically for your project transfers to you.
              </li>
              <li>
                <strong>Portfolio Showcase:</strong> {profile.publicName} reserves the right to include screenshots and links to the
                publicly launched website within our portfolio and case studies, unless a non-disclosure agreement (NDA) is executed prior.
              </li>
            </ul>
          </section>

          {/* 9. Demo Websites & Concepts */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              9. Demonstration Concepts &amp; Interactive Previews
            </h2>
            <p>
              Interactive concepts and salon templates showcased on <strong>janidudev.com</strong> (such as Lucia Atelier, Milan Marble,
              or Swiss Classic) are created as design demonstrations to illustrate capabilities, layout aesthetics, and booking flows.
              They do not represent real third-party businesses unless explicitly identified as an authentic client project.
            </p>
          </section>

          {/* 10. Limitation of Liability */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              10. Warranty &amp; Limitation of Liability
            </h2>
            <p>
              Websites are rigorously tested on modern browsers prior to deployment. After public handoff, {profile.publicName} is
              not liable for downtime caused by third-party hosting, DNS failures, unauthorized customer code modifications, or third-party
              API changes. Total liability under any legal theory is strictly limited to the actual fees paid for the specific project milestone.
            </p>
          </section>

          {/* 11. Contact */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              11. Inquiries Regarding Terms
            </h2>
            <p>
              For legal inquiries, contract clarifications, or bespoke commercial agreements, please contact:
            </p>
            <div className="rounded-xl border border-border bg-white p-4 space-y-1.5 text-sm">
              <p>
                <strong>Operator:</strong> {profile.publicName} ({profile.name})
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
            </div>
          </section>
        </div>

        {/* Footer Navigation */}
        <div className="mt-12 pt-8 border-t border-border flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy-policy" className="font-medium text-primary hover:underline">
              Privacy Policy →
            </Link>
            <Link href="/data-deletion" className="font-medium text-muted-foreground hover:text-foreground hover:underline">
              Data Deletion Instructions →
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
