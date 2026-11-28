import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { profile, siteUrl } from "@/lib/data";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Standard freelance web design and development Terms of Service for Janidu Dev (janidudev.com).",
  alternates: { canonical: `${siteUrl}/terms` },
};

const LAST_UPDATED = "November 28, 2026";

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
          <p className="section-label">Legal</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            Terms of Service
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Last updated: {LAST_UPDATED} · Applies to {profile.publicName} (janidudev.com)
          </p>
        </header>

        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-foreground/90">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              1. Overview &amp; Acceptance
            </h2>
            <p>
              These Terms of Service govern your use of <strong>janidudev.com</strong> and any
              freelance web design, web development, booking integration, or maintenance
              services provided by <strong>{profile.publicName}</strong> (based in Kandy, Sri Lanka,
              working with business clients worldwide). By visiting this website, submitting an
              enquiry, or commissioning a project, you agree to these terms.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              2. Project Scope &amp; Written Proposals
            </h2>
            <p>
              Every paid project begins with a written proposal or agreement outlining the exact
              deliverables, timeline, pricing, and included revisions. Work begins once both
              parties confirm the written scope and the initial deposit is received. Requests
              outside the agreed scope (such as extra pages, custom integrations, or redesigns)
              will be quoted and approved in writing before additional work starts.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              3. Payments &amp; Milestones
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                Standard projects follow a <strong>50% upfront deposit</strong> to reserve your
                slot and begin development, and a <strong>50% final payment</strong> upon
                approval of your private preview link and before final launch or file handoff.
              </li>
              <li>
                Invoices are payable in the agreed currency (USD, GBP, AUD, LKR, or other agreed
                currency) via bank transfer, card, or approved international payment methods.
              </li>
              <li>
                Third-party costs such as domain registration, paid hosting tiers, premium fonts,
                stock media, or third-party booking/SMS subscriptions are billed directly by the
                respective provider unless explicitly included in your written proposal.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              4. Client Responsibilities &amp; Timelines
            </h2>
            <p>
              Project timelines depend on timely feedback and delivery of required business
              materials (such as logos, photos, service menus, pricing, and domain access). If a
              project is paused by the client for more than 30 days without communication, the
              schedule may be adjusted based on current availability.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              5. Revisions &amp; Approval
            </h2>
            <p>
              Before launch, you receive a private preview link to review the website on both
              mobile and desktop devices. Reasonable design and copy revisions within the agreed
              scope are included as specified in your proposal. Once you approve the preview and
              complete final payment, the website is launched on your domain.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              6. Intellectual Property &amp; Ownership
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Your Content:</strong> You retain full ownership of all text, logos,
                brand assets, and photos you provide, and you confirm you have the legal right to
                use them on your website.
              </li>
              <li>
                <strong>Final Deliverables:</strong> Upon receipt of full payment, you own the
                custom website design and project deliverables created specifically for your
                business.
              </li>
              <li>
                <strong>Reusable Code &amp; Portfolio Rights:</strong> {profile.publicName} retains
                ownership of general-purpose code libraries, templates, and tools used across
                projects, and may showcase completed websites in the portfolio unless you request
                confidentiality in writing.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              7. Demo Websites &amp; Design Concepts
            </h2>
            <p>
              Interactive demos and industry concepts shown on <strong>janidudev.com</strong> are
              clearly labeled as Demo Websites or Design Concepts. They are provided solely to
              demonstrate layout, booking flows, and visual quality and do not represent live
              third-party businesses unless explicitly marked as a Client Project.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              8. Cancellations &amp; Refunds
            </h2>
            <p>
              Either party may cancel a project in writing before launch. Because deposits reserve
              dedicated development time and cover initial design and setup work, deposits are
              non-refundable once work has started. If a project is canceled mid-way, you will
              only be billed for completed milestones up to the cancellation date.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              9. Warranty &amp; Limitation of Liability
            </h2>
            <p>
              All websites are tested on modern desktop and mobile browsers prior to launch. After
              launch, {profile.publicName} is not liable for indirect or consequential losses,
              third-party service outages (hosting, DNS, email, or booking providers), or issues
              caused by unauthorized edits made after handoff. Total liability for any claim is
              limited to the fees paid for the specific project.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              10. Contact Information
            </h2>
            <p>
              If you have any questions about these Terms of Service, please contact{" "}
              <a
                href={`mailto:${profile.email}`}
                className="font-medium text-primary underline underline-offset-2"
              >
                {profile.email}
              </a>{" "}
              or message{" "}
              <span className="font-medium text-foreground">{profile.whatsapp}</span>.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-wrap items-center justify-between gap-4 text-sm">
          <Link href="/privacy" className="font-medium text-primary hover:underline">
            Read our Privacy Policy →
          </Link>
          <Link href="/#contact" className="text-muted-foreground hover:text-foreground">
            Have a question? Contact us
          </Link>
        </div>
      </div>
    </article>
  );
}
