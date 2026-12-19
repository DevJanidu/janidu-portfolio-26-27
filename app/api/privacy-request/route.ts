import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { CURRENT_POLICY_VERSION, profile } from "@/lib/data";
import { getDb, isDatabaseConfigured, schema } from "@/lib/db";
import { getPublicSiteSettings } from "@/lib/cms/queries";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { escapeHtml } from "@/lib/submission-delivery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const privacyRequestSchema = z.object({
  requestType: z.enum(["deletion", "access", "correction", "objection"]),
  email: z.string().trim().email("Please enter a valid email address.").max(200),
  details: z.string().trim().min(10, "Please describe your request briefly.").max(1500),
  website: z.string().optional(), // honeypot
});

function maskEmailHint(email: string): string {
  const [local, domain] = email.toLowerCase().split("@");
  if (!local || !domain) return "redacted";
  const visible = local.slice(0, 2);
  return `${visible}***@${domain}`;
}

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = privacyRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check your request details." },
      { status: 400 }
    );
  }

  // Honeypot silent accept (anti-bot, no enumeration)
  if (parsed.data.website) {
    return NextResponse.json({ ok: true });
  }

  const { requestType, email, details } = parsed.data;
  const emailHash = crypto
    .createHash("sha256")
    .update(email.toLowerCase())
    .digest("hex");
  const contactHint = maskEmailHint(email);
  const id = `pr_${crypto.randomUUID()}`;

  try {
    const settings = await getPublicSiteSettings();
    const policyVersion =
      settings?.legalMetaJson?.policyVersion || CURRENT_POLICY_VERSION;

    if (isDatabaseConfigured()) {
      await getDb().insert(schema.privacyRequests).values({
        id,
        requestType,
        requesterEmailHash: emailHash,
        requesterContactHint: contactHint,
        status: "received",
        verificationMethod: "email_reply_pending",
        notes: `Submitted via /data-deletion (${requestType})`,
        policyVersion,
      });
    }

    const adminInbox =
      process.env.ADMIN_NOTIFICATION_EMAIL?.trim() ||
      process.env.CONTACT_TO_EMAIL?.trim() ||
      settings?.publicEmail ||
      profile.email;

    if (adminInbox) {
      await sendTransactionalEmail({
        to: adminInbox,
        replyTo: email,
        subject: `Privacy Request (${requestType}) — ${contactHint}`,
        text: [
          `Privacy Rights Request received via /data-deletion`,
          `Reference ID: ${id}`,
          `Type: ${requestType}`,
          `Requester email: ${email}`,
          `Policy version: ${policyVersion}`,
          "",
          "Details:",
          details,
          "",
          "Next step: Verify requester identity proportionately before disclosing or deleting any personal data. Target completion: within 30 days.",
        ].join("\n"),
        html: `<div style="font-family:Inter,sans-serif;font-size:14px;line-height:1.6;">
          <h2 style="margin:0 0 12px;">Privacy Request (${escapeHtml(requestType)})</h2>
          <p><strong>Reference:</strong> ${escapeHtml(id)}</p>
          <p><strong>Requester email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Policy version:</strong> ${escapeHtml(policyVersion)}</p>
          <p style="white-space:pre-wrap;">${escapeHtml(details)}</p>
          <p style="color:#6b7280;font-size:12px;">Verify identity proportionately before acting. Target response within 30 days.</p>
        </div>`,
        templateName: "privacy_request_admin",
      }).catch(() => {});
    }

    // Neutral response prevents account enumeration (never reveals whether email exists in DB)
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[privacy-request POST]", err);
    return NextResponse.json(
      { error: `Could not submit right now. Please email ${profile.email} directly.` },
      { status: 502 }
    );
  }
}
