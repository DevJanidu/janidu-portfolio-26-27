import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Calculator, CheckCircle2, Mail, Scale, ShieldAlert } from "lucide-react";
import { CURRENT_POLICY_DATE_LABEL, CURRENT_POLICY_VERSION, profile } from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatPrice, getPriceRegion } from "@/lib/pricing/regions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Refund & Cancellation Policy",
  description:
    "Plain-English Refund & Cancellation Policy for JaniduDev Studio (janidudev.com), including the milestone-based refund formula and worked examples.",
  path: "/refund-policy",
});

export default async function RefundPolicyPage() {
  const region = await getPriceRegion();
  const baseFee = region === "LK" ? 50000 : 1000;
  const f = (n: number) => formatPrice(region, n) ?? `${n}`;
  const zeroMoney = region === "LK" ? "LKR 0" : region === "AU" ? "A$0" : "US$0";
  const baseStr = f(baseFee);
  const EXAMPLES = [
    { completed: `${zeroMoney} (0%)`, paid: f(baseFee * 0.5), refund: f(baseFee * 0.5) },
    { completed: `${f(baseFee * 0.25)} (25%)`, paid: f(baseFee * 0.5), refund: f(baseFee * 0.25) },
    { completed: `${f(baseFee * 0.5)} (50%)`, paid: f(baseFee * 0.5), refund: zeroMoney },
    { completed: `${f(baseFee * 0.75)} (75%)`, paid: f(baseFee * 0.5), refund: `${zeroMoney}; no additional development charge` },
    { completed: `${f(baseFee * 0.8)} (80%)`, paid: f(baseFee), refund: f(baseFee * 0.2) },
  ];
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
          <p className="section-label">Commercial Policies</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            Refund &amp; Cancellation Policy
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {CURRENT_POLICY_DATE_LABEL} · Version {CURRENT_POLICY_VERSION} · Applies to {profile.publicName} (janidudev.com)
          </p>
        </header>

        <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-foreground/90">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">1. Overview</h2>
            <p>
              This policy explains how cancellations and refunds work for custom web development,
              business software, and creative projects delivered by <strong>{profile.publicName}</strong>{" "}
              (operated by {profile.name}, an independent solo freelance web developer based in Sri Lanka).
              Your individual written proposal and service agreement specify exact project milestones and
              values, and nothing in this policy reduces any mandatory statutory rights that apply to you.
            </p>
          </section>

          <section className="space-y-4 rounded-2xl border border-blue-200/70 bg-blue-50/40 p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Calculator className="size-5 text-blue-600" />
              2. Cancellation Before Completion (Development Fee Formula)
            </h2>
            <p>
              If you choose to cancel an ongoing project before completion, any refund of the
              development fee is calculated strictly from verified development payments received and
              the evidenced value of objectively completed agreed milestones, never from an arbitrary
              percentage of your deposit or elapsed calendar time alone.
            </p>
            <div className="rounded-xl border border-blue-200 bg-white p-4 font-mono text-xs sm:text-sm space-y-1 text-foreground">
              <p>paidDevelopmentFee = verified development payments actually received</p>
              <p>earnedDevelopmentFee = evidenced value of completed agreed work (capped at total fee)</p>
              <p className="font-semibold text-primary">
                refundAmount = max(0, paidDevelopmentFee - earnedDevelopmentFee)
              </p>
            </div>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>No blanket 80% no-refund threshold:</strong> Unearned development payments are
                refundable under this formula even if you prepaid the full project fee in advance.
              </li>
              <li>
                <strong>No work started:</strong> If custom work has not yet started when you cancel,
                your unearned development payment is refundable in full under this formula.
              </li>
              <li>
                <strong>No surprise balance bill on cancellation:</strong> In an ordinary client-initiated
                cancellation, if the evidenced value of completed work exceeds what you have already paid,
                {profile.publicName} retains only the verified payments already received, does not request
                additional development payments for the difference, and closes the project cleanly.
              </li>
              <li>
                <strong>Separately approved third-party costs:</strong> Pre-approved third-party expenses
                (such as domain registrations or paid third-party licenses purchased specifically on your
                written instruction) are accounted for separately under agreed terms and applicable law and never
                double-counted and never disguised as a non-refundable booking fee.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">
              3. Plain-English Worked Example ({baseStr} Project)
            </h2>
            <p className="text-muted-foreground">
              Suppose your agreed total development fee is <strong>{baseStr}</strong> with clearly
              defined milestone values documented in your written proposal:
            </p>
            <div className="overflow-x-auto rounded-xl border border-border bg-white">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-3 font-semibold">Evidenced work value completed</th>
                    <th className="px-4 py-3 font-semibold">Development payment received</th>
                    <th className="px-4 py-3 font-semibold">Refund</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {EXAMPLES.map((row) => (
                    <tr key={row.completed}>
                      <td className="px-4 py-3 font-medium text-foreground">{row.completed}</td>
                      <td className="px-4 py-3 text-muted-foreground">{row.paid}</td>
                      <td className="px-4 py-3 font-medium text-foreground">{row.refund}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <CheckCircle2 className="size-5 text-emerald-600" />
              4. Completed &amp; Launched Projects, Defects, and Studio Cancellation
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>
                <strong>After completion, written approval, and launch:</strong> Once agreed work is
                genuinely complete, approved by you in writing, and launched, no discretionary change-of-mind
                refund applies.
              </li>
              <li>
                <strong>Developer-caused defects:</strong> If a defect occurs within agreed scope, it is
                remedied free of charge under our 30-day after-launch warranty and support terms.
              </li>
              <li>
                <strong>Material non-delivery or studio-initiated cancellation:</strong> If {profile.publicName}
                cannot deliver agreed work or cancels a project, we will discuss a fair remedy, including a
                refund of unearned payments or any remedy required by applicable law.
              </li>
              <li>
                <strong>Paused projects:</strong> Pausing a project due to missing client content or
                feedback (after 14 calendar days with notice) does not automatically forfeit your deposit;
                this cancellation formula applies only if the project is actually cancelled.
              </li>
            </ul>
          </section>

          <section className="space-y-3 rounded-2xl border border-border bg-white p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Mail className="size-5 text-primary" />
              5. How to Request Cancellation or a Refund
            </h2>
            <ol className="list-decimal pl-5 space-y-2 text-muted-foreground">
              <li>
                Send a written request to{" "}
                <a href={`mailto:${profile.email}?subject=Cancellation%20or%20Refund%20Request`} className="font-medium text-primary hover:underline">
                  {profile.email}
                </a>{" "}
                including your project name, invoice or receipt reference, and brief reason.
              </li>
              <li>
                {profile.publicName} will review the written proposal, evidenced milestone progress, and
                verified payment receipts, then share a clear written calculation and breakdown.
              </li>
              <li>
                Once approved, refunds are processed via the appropriate verified payment method, targeting{" "}
                <strong>7 to 14 business days</strong>, subject to banking/transfer timelines and any shorter
                mandatory legal deadline that applies. No arbitrary refund processing fee is charged by{" "}
                {profile.publicName}.
              </li>
            </ol>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Scale className="size-5 text-primary" />
              6. Mandatory Statutory Rights
            </h2>
            <p className="text-muted-foreground">
              Nothing in this policy excludes, restricts, or modifies any non-waivable consumer guarantee,
              cancellation right, or statutory remedy available to you under applicable law in your
              jurisdiction. If you have a dispute, please contact{" "}
              <a href={`mailto:${profile.email}`} className="text-primary hover:underline">{profile.email}</a>{" "}
              first so we can work toward a fair written resolution within 14 days.
            </p>
          </section>

          <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs text-amber-950 flex gap-2.5">
            <ShieldAlert className="size-4 shrink-0 mt-0.5 text-amber-700" />
            <p>
              <strong>Policy Notice:</strong> Public legal pages provide general commercial information.
              Project-specific milestones, currency, and deliverables are confirmed in your individual
              written proposal and agreement.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/terms" className="font-medium text-primary hover:underline">Terms of Service →</Link>
            <Link href="/privacy-policy" className="font-medium text-muted-foreground hover:text-foreground hover:underline">Privacy Policy →</Link>
            <Link href="/data-deletion" className="font-medium text-muted-foreground hover:text-foreground hover:underline">Data Deletion →</Link>
          </div>
          <Link href="/#contact" className="text-muted-foreground hover:text-foreground">Questions? Contact studio</Link>
        </div>
      </div>
    </article>
  );
}
