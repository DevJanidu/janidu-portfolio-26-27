import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { profile, siteUrl } from "@/lib/data";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Janidu Dev (janidudev.com) collects, uses, and protects your personal information.",
  alternates: { canonical: `${siteUrl}/privacy` },
};

const LAST_UPDATED = "November 28, 2026";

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
          <p className="section-label">Legal</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Last updated: {LAST_UPDATED} · Applies to {profile.publicName} (janidudev.com)
          </p>
        </header>

        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-foreground/90">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              1. Who We Are
            </h2>
            <p>
              This website (<strong>https://www.janidudev.com</strong>) is operated by{" "}
              <strong>{profile.publicName}</strong>, an independent freelance web design and
              development studio based in Kandy, Sri Lanka. Your privacy is respected, and we
              only collect the minimum information needed to respond to your enquiries and
              deliver client projects.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              2. Information We Collect
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Project Enquiries:</strong> When you submit the contact form, we collect
                your name, email address, business name (optional), country, design preference,
                and project message.
              </li>
              <li>
                <strong>Customer Reviews:</strong> When you submit a review on{" "}
                <Link href="/reviews" className="text-primary underline underline-offset-2">
                  /reviews
                </Link>
                , we collect your name, optional business name, country, rating, comment, and a
                private verification email. Your private email is <strong>never</strong> published
                or displayed publicly.
              </li>
              <li>
                <strong>Basic Website Analytics:</strong> We may collect privacy-friendly page
                visit counts and standard analytics data to understand which portfolio pages are
                helpful. We do not sell personal data or run invasive ad-tracking profiles.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              3. How We Use Your Information
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>To reply to your project enquiries and prepare written website proposals.</li>
              <li>To communicate during active website design, development, and launch phases.</li>
              <li>To verify and publish approved customer testimonials (with your permission).</li>
              <li>To maintain website security, prevent spam, and improve site performance.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              4. Trusted Infrastructure &amp; Third-Party Services
            </h2>
            <p>
              We never sell or rent your personal data. To operate this website reliably and
              securely, data is processed by trusted infrastructure providers under strict
              security controls:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>Vercel</strong> (website hosting and edge delivery)
              </li>
              <li>
                <strong>Neon</strong> (encrypted PostgreSQL database and object storage)
              </li>
              <li>
                <strong>Resend &amp; Private Email</strong> (transactional email notifications
                and enquiry replies)
              </li>
              <li>
                <strong>Upstash Redis</strong> (performance caching)
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              5. Cookies &amp; Session Data
            </h2>
            <p>
              Public visitors can browse <strong>janidudev.com</strong> without creating an
              account. Essential browser storage may be used for basic UI preferences (such as
              remembering that you closed an announcement banner during your visit). Strictly
              necessary authentication cookies are used only for the private site administrator.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              6. Data Retention &amp; Security
            </h2>
            <p>
              Enquiry messages and client records are stored securely over HTTPS/TLS in encrypted
              databases and retained only as long as needed to handle your project, support your
              launched website, or satisfy standard business accounting records.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              7. Your Privacy Rights
            </h2>
            <p>
              Regardless of where you are located (including the US, UK, EU, Australia, Canada,
              or Sri Lanka), you have the right to request:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>A copy of the personal data we hold about you.</li>
              <li>Correction of inaccurate details or removal of a published testimonial.</li>
              <li>Permanent deletion of your enquiry or contact information.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              8. Contact Us for Privacy Requests
            </h2>
            <p>
              To exercise any privacy right or ask a question about this Privacy Policy, email{" "}
              <a
                href={`mailto:${profile.email}`}
                className="font-medium text-primary underline underline-offset-2"
              >
                {profile.email}
              </a>{" "}
              and we will respond promptly.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-wrap items-center justify-between gap-4 text-sm">
          <Link href="/terms" className="font-medium text-primary hover:underline">
            Read our Terms of Service →
          </Link>
          <Link href="/#contact" className="text-muted-foreground hover:text-foreground">
            Have a question? Contact us
          </Link>
        </div>
      </div>
    </article>
  );
}
