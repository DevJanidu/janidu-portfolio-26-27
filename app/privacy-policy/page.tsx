import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, MessageSquare, Bot, Database, Trash2, Mail } from "lucide-react";
import { profile, siteUrl } from "@/lib/data";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Janidu Dev (janidudev.com) collects, uses, processes, and protects your personal data across our website, WhatsApp Cloud API communication, and client services.",
  alternates: { canonical: `${siteUrl}/privacy-policy` },
};

const LAST_UPDATED = "November 29, 2026";

export default function PrivacyPolicyPage() {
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
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Last updated: {LAST_UPDATED} · Applies to {profile.publicName} (janidudev.com) &amp; official communications
          </p>
        </header>

        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-foreground/90">
          {/* 1. Who We Are */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <ShieldCheck className="size-5 text-primary" />
              1. Who We Are &amp; Scope
            </h2>
            <p>
              This website (<strong>https://www.janidudev.com</strong>) and our direct client communications
              are operated by <strong>{profile.publicName}</strong>, an independent freelance web design and
              development studio based in Kandy, Sri Lanka, serving clients across the US, UK, Australia,
              Sri Lanka, and worldwide.
            </p>
            <p>
              This Privacy Policy explains how we collect, store, protect, and process your personal information
              when you visit our website, submit a project inquiry, leave a customer review, or communicate with us
              through email or our official <strong>Meta WhatsApp Cloud API</strong> business channels.
            </p>
          </section>

          {/* 2. Information We Collect */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              2. Information We Collect
            </h2>
            <p>
              We only collect information necessary to answer inquiries, provide project estimates, deliver web
              development services, and maintain secure business communications:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Website Inquiries:</strong> When you submit our contact form, we collect your name,
                email address, optional business name, country, design preferences, and project scope details.
              </li>
              <li>
                <strong>WhatsApp Messaging Data:</strong> When you message our official WhatsApp Business account,
                we receive your WhatsApp phone number (mobile number with country code), profile display name,
                the text content of your messages, timestamps, delivery receipts, and any media or documents you
                share (e.g. project briefs, brand assets, or mockups).
              </li>
              <li>
                <strong>Customer Reviews:</strong> When you submit a review on{" "}
                <Link href="/reviews" className="text-primary underline underline-offset-2">
                  /reviews
                </Link>
                , we collect your name, optional business name, country, rating, testimonial text, and a private
                verification email. Your email is strictly confidential and is <strong>never</strong> displayed publicly.
              </li>
              <li>
                <strong>Technical &amp; Log Data:</strong> When you access our website or API endpoints, our hosting
                infrastructure logs basic request telemetry including IP address, browser user-agent, operating system,
                and page access times to protect against abuse and ensure high availability.
              </li>
            </ul>
          </section>

          {/* 3. WhatsApp Integration & AI-Assisted Communication */}
          <section className="space-y-3 rounded-2xl border border-blue-200/60 bg-blue-50/40 p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Bot className="size-5 text-blue-600" />
              3. WhatsApp Cloud API &amp; AI-Assisted Communication
            </h2>
            <p>
              To offer fast responses and seamless client support across global time zones, we utilize the official{" "}
              <strong>Meta WhatsApp Cloud API</strong> alongside AI-assisted communication workflows:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Purpose of Processing:</strong> Inquiries sent to our WhatsApp number ({profile.whatsapp})
                are processed to answer questions regarding our services, share project portfolios, estimate timelines,
                and assist in onboarding new client projects.
              </li>
              <li>
                <strong>AI-Assisted Responses:</strong> Initial greetings, FAQ clarifications, and project intake questions
                may be generated or drafted with the assistance of automated language models. These tools process the text of
                your inquiry solely to generate relevant, helpful replies.
              </li>
              <li>
                <strong>Human Oversight &amp; Verification:</strong> AI assistants do not finalize contracts, sign agreements,
                or commit to custom pricing independently. Every formal project proposal, contract, design deliverable,
                and invoice is personally reviewed and approved by Janidu Dev.
              </li>
              <li>
                <strong>Requesting a Human Agent:</strong> You can speak directly with Janidu at any time by messaging{" "}
                <em>"Human agent"</em>, <em>"Speak to Janidu"</em>, or by emailing us directly at{" "}
                <a href={`mailto:${profile.email}`} className="text-primary underline underline-offset-2">
                  {profile.email}
                </a>
                .
              </li>
            </ul>
          </section>

          {/* 4. Purpose and Legal Basis for Processing */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              4. How We Use Your Information &amp; Legal Grounds
            </h2>
            <p>
              We process personal data based on the following legitimate grounds:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>To Take Pre-Contractual Steps &amp; Perform Contracts:</strong> To respond to client inquiries,
                provide quotes, build websites, integrate booking systems, and deliver client handovers.
              </li>
              <li>
                <strong>Legitimate Business Interests:</strong> To maintain secure digital communications, prevent spam,
                monitor server health, and improve customer service efficiency.
              </li>
              <li>
                <strong>With Your Consent:</strong> To publish customer reviews or case study screenshots with your explicit
                written permission.
              </li>
              <li>
                <strong>Legal &amp; Accounting Obligations:</strong> To issue verifiable tax invoices and maintain accurate
                accounting records as required by commercial regulations.
              </li>
            </ul>
          </section>

          {/* 5. Third-Party Subprocessors & Data Sharing */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Database className="size-5 text-primary" />
              5. Trusted Infrastructure &amp; Third-Party Services
            </h2>
            <p>
              We do not sell, rent, monetize, or trade your personal data or phone number to data brokers, marketing agencies,
              or third-party advertisers. Data is shared exclusively with verified infrastructure providers necessary to operate
              our website and communication services:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Meta Platforms, Inc. (Meta WhatsApp Cloud API):</strong> Delivers cloud messaging infrastructure,
                routing inbound and outbound WhatsApp conversations securely under Meta's Business Terms.
              </li>
              <li>
                <strong>Vercel Inc.:</strong> Application hosting, edge network routing, serverless compute, and SSL/TLS encryption.
              </li>
              <li>
                <strong>Neon Inc.:</strong> Serverless PostgreSQL database and secure object storage with data encrypted in transit
                and at rest.
              </li>
              <li>
                <strong>Resend Inc.:</strong> Transactional email delivery for inquiry alerts and verification notifications.
              </li>
              <li>
                <strong>Upstash Inc.:</strong> In-memory Redis caching for performance optimization and API rate-limiting defense.
              </li>
            </ul>
          </section>

          {/* 6. Cookies and Local Storage */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              6. Cookies &amp; Storage Preferences
            </h2>
            <p>
              Visitors can browse <strong>janidudev.com</strong> without creating an account. We use browser session storage
              only for essential interface preferences, such as remembering when you dismiss an announcement banner during a session.
              Authentication cookies are restricted strictly to authorized administrative access.
            </p>
          </section>

          {/* 7. Data Retention & Security */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              7. Data Retention &amp; Security Standards
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Inquiries &amp; WhatsApp Chat Logs:</strong> Retained for up to 12 months after the last communication
                or for the duration of an ongoing client relationship, unless you request earlier deletion.
              </li>
              <li>
                <strong>Financial &amp; Contractual Records:</strong> Retained for up to 5 years to comply with tax and statutory
                accounting requirements.
              </li>
              <li>
                <strong>Server &amp; Webhook Logs:</strong> Stored for up to 30 days for diagnostics, rate-limiting, and security defense.
              </li>
              <li>
                <strong>Security Measures:</strong> All data in transit is protected using modern HTTPS / TLS 1.3 encryption.
                Databases are encrypted at rest with multi-factor authentication enforced on administrative accounts.
              </li>
            </ul>
          </section>

          {/* 8. User Rights & Data Deletion */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Trash2 className="size-5 text-rose-600" />
              8. Your Privacy Rights &amp; Data Deletion Requests
            </h2>
            <p>
              You maintain full control over your personal data. You have the right to request access to the data we hold,
              correct inaccurate information, revoke consent, or request permanent deletion of your contact records and chat transcripts.
            </p>
            <p>
              For complete instructions on submitting a data deletion request for WhatsApp or website data, please visit our dedicated
              data deletion portal:
            </p>
            <div className="pt-2">
              <Link
                href="/data-deletion"
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
              >
                View Meta WhatsApp User Data Deletion Instructions (/data-deletion) →
              </Link>
            </div>
          </section>

          {/* 9. Contact Us */}
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Mail className="size-5 text-primary" />
              9. Contact &amp; Privacy Officer
            </h2>
            <p>
              If you have any questions about this Privacy Policy, your personal data, or our Meta WhatsApp Cloud API integration,
              please reach out directly:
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
              <p>
                <strong>Location:</strong> {profile.location}
              </p>
            </div>
          </section>
        </div>

        {/* Footer Navigation */}
        <div className="mt-12 pt-8 border-t border-border flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/terms" className="font-medium text-primary hover:underline">
              Terms of Service →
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
