import crypto from "crypto";
import { NextResponse } from "next/server";
import { CURRENT_POLICY_VERSION, profile } from "@/lib/data";
import { normalizeCountry } from "@/lib/countries";
import { ensureDatabaseSchema, getSql, isDatabaseConfigured } from "@/lib/db";
import { getPublicProjectBySlug, getPublicSiteSettings } from "@/lib/cms/queries";
import {
  appendPrivateSubmission,
  escapeHtml,
  isSmtpConfigured,
  postJsonWebhook,
  sendSmtpMail,
} from "@/lib/submission-delivery";
import { sendTransactionalEmail } from "@/lib/email/resend";
import {
  buildEnquiryAcknowledgementEmail,
  buildNewEnquiryAdminEmail,
} from "@/lib/email/templates";
import { invalidateCacheTags } from "@/lib/cache/redis";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Lightweight in-memory duplicate & burst throttle per IP/email
const recentSubmissions = new Map<string, number>();

type InquiryPayload = {
  name?: string;
  email?: string;
  businessName?: string;
  country?: string;
  message?: string;
  selectedDesign?: string;
  packageName?: string;
  subject?: string;
  company?: string;
};

export async function POST(request: Request) {
  let body: InquiryPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (body.company) {
    return NextResponse.json({ ok: true });
  }

  const name = body.name?.trim() ?? "";
  const email = body.email?.trim() ?? "";
  const businessName = body.businessName?.trim() ?? "";
  const country = normalizeCountry(body.country);
  const message = body.message?.trim() ?? "";
  const rawDesign = body.selectedDesign?.trim() ?? "";
  const packageName = body.packageName?.trim() ?? "";

  if (!name || name.length < 2) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (!message || message.length < 10) {
    return NextResponse.json(
      { error: "Please share a few details about what you want built." },
      { status: 400 }
    );
  }
  if (name.length > 140 || email.length > 200 || businessName.length > 160 || message.length > 5000) {
    return NextResponse.json({ error: "One or more fields exceed the maximum length." }, { status: 400 });
  }

  // Deduplicate rapid accidental double-clicks (30s window per email+message hash)
  const dedupeKey = crypto
    .createHash("sha256")
    .update(`${email.toLowerCase()}::${message.slice(0, 200)}`)
    .digest("hex");
  const nowMs = Date.now();
  const prevMs = recentSubmissions.get(dedupeKey);
  if (prevMs && nowMs - prevMs < 30_000) {
    return NextResponse.json({ ok: true, duplicateIgnored: true });
  }
  if (recentSubmissions.size > 500) recentSubmissions.clear();
  recentSubmissions.set(dedupeKey, nowMs);

  let designLabel = rawDesign;
  if (rawDesign) {
    const dbProject = await getPublicProjectBySlug(rawDesign, { allowPreview: false });
    if (dbProject) {
      const refUrl = dbProject.liveUrl || dbProject.demoUrl;
      designLabel = refUrl ? `${dbProject.title} (${refUrl})` : dbProject.title;
    }
  }

  const settings = await getPublicSiteSettings();
  const activePolicyVersion =
    settings?.legalMetaJson?.policyVersion || CURRENT_POLICY_VERSION;

  const submissionId = `inq_${crypto.randomUUID()}`;
  const submittedAt = new Date().toISOString();

  const subjectLine =
    body.subject?.trim() ||
    (businessName
      ? `New project inquiry (${country}): ${businessName} (${name})`
      : `New project inquiry (${country}) from ${name}`);

  const textLines = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Country: ${country}`,
    businessName ? `Business name: ${businessName}` : null,
    designLabel ? `Selected reference: ${designLabel}` : null,
    packageName ? `Selected package: ${packageName}` : null,
    `Policy version acknowledged: ${activePolicyVersion}`,
    `Submitted at: ${submittedAt}`,
    "",
    "Project details:",
    message,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  const html = `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; font-size: 15px; line-height: 1.6; color: #111827;">
      <h2 style="margin: 0 0 16px; font-size: 18px;">New website inquiry</h2>
      <p style="margin: 4px 0;"><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p style="margin: 4px 0;"><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p style="margin: 4px 0;"><strong>Country:</strong> ${escapeHtml(country)}</p>
      ${businessName ? `<p style="margin: 4px 0;"><strong>Business name:</strong> ${escapeHtml(businessName)}</p>` : ""}
      ${designLabel ? `<p style="margin: 4px 0;"><strong>Selected reference:</strong> ${escapeHtml(designLabel)}</p>` : ""}
      ${packageName ? `<p style="margin: 4px 0;"><strong>Package:</strong> ${escapeHtml(packageName)}</p>` : ""}
      <p style="margin: 4px 0;"><strong>Policy version:</strong> ${escapeHtml(activePolicyVersion)}</p>
      <hr style="margin: 16px 0; border: 0; border-top: 1px solid #e5e7eb;" />
      <p style="margin: 0 0 8px;"><strong>What they want built:</strong></p>
      <p style="margin: 0; white-space: pre-wrap;">${escapeHtml(message)}</p>
    </div>
  `;

  let savedInDb = false;
  let delivered = false;
  let storedOnDisk = false;

  try {
    if (isDatabaseConfigured()) {
      await ensureDatabaseSchema();
      const sql = getSql();
      const rows = await sql`
        INSERT INTO inquiries (
          id, name, email, business_name, country, selected_design, package_name, message,
          policy_version, policy_accepted_at, last_contacted_at
        )
        VALUES (
          ${submissionId},
          ${name},
          ${email},
          ${businessName || null},
          ${country},
          ${designLabel || null},
          ${packageName || null},
          ${message},
          ${activePolicyVersion},
          NOW(),
          NOW()
        )
        RETURNING id
      `;
      savedInDb = rows.length > 0;
    }

    const shouldNotifyAdmin = settings ? settings.notifyNewEnquiry : true;
    const adminInbox =
      process.env.ADMIN_NOTIFICATION_EMAIL?.trim() ||
      process.env.CONTACT_TO_EMAIL?.trim() ||
      settings?.publicEmail ||
      profile.email;
    const dashboardBase =
      process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.janidudev.com";

    if (shouldNotifyAdmin && adminInbox) {
      const adminEmail = buildNewEnquiryAdminEmail({
        name,
        email,
        businessName: businessName || null,
        country,
        selectedDesign: designLabel || null,
        message,
        dashboardUrl: `${dashboardBase}/admin/enquiries`,
      });
      const res = await sendTransactionalEmail({
        to: adminInbox,
        replyTo: email,
        subject: adminEmail.subject,
        html: adminEmail.html,
        text: adminEmail.text,
        templateName: "new_enquiry_admin",
      });
      delivered = delivered || res.sent;
    } else if (isSmtpConfigured()) {
      delivered = await sendSmtpMail({
        fromLabel: "JaniduDev Studio Project Inquiry",
        replyToName: name,
        replyToEmail: email,
        subject: subjectLine,
        text: textLines,
        html,
      });
    }

    const ackEmail = buildEnquiryAcknowledgementEmail({
      name,
      businessName: businessName || null,
    });
    await sendTransactionalEmail({
      to: email,
      replyTo: settings?.publicEmail || profile.email,
      subject: ackEmail.subject,
      html: ackEmail.html,
      text: ackEmail.text,
      templateName: "enquiry_acknowledgement",
    });

    if (process.env.CONTACT_WEBHOOK_URL) {
      const webhookOk = await postJsonWebhook(process.env.CONTACT_WEBHOOK_URL, {
        id: submissionId,
        type: "project_inquiry",
        submittedAt,
        name,
        email,
        businessName: businessName || undefined,
        country,
        selectedDesign: designLabel || undefined,
        packageName: packageName || undefined,
        policyVersion: activePolicyVersion,
        message,
      });
      delivered = delivered || webhookOk;
    }

    if (!savedInDb) {
      storedOnDisk = await appendPrivateSubmission("inquiry-submissions.private.json", {
        id: submissionId,
        submittedAt,
        name,
        email,
        businessName: businessName || undefined,
        country,
        selectedDesign: designLabel || undefined,
        packageName: packageName || undefined,
        policyVersion: activePolicyVersion,
        message,
      });
    }
  } catch (error) {
    console.error("Inquiry submission persistence/delivery failed:", error);
    const settings = await getPublicSiteSettings().catch(() => null);
    const whatsapp = settings?.publicWhatsapp?.trim() || profile.whatsapp;
    return NextResponse.json(
      {
        error: `Could not save your inquiry right now. Please email ${profile.email} directly or message ${whatsapp} on WhatsApp.`,
      },
      { status: 502 }
    );
  }

  if (!savedInDb && !delivered && !storedOnDisk) {
    const settings = await getPublicSiteSettings().catch(() => null);
    const whatsapp = settings?.publicWhatsapp?.trim() || profile.whatsapp;
    return NextResponse.json(
      {
        error: `Form delivery is not configured on this server yet. Please email ${profile.email} directly or message ${whatsapp} on WhatsApp.`,
      },
      { status: 503 }
    );
  }

  if (savedInDb) {
    await invalidateCacheTags(["enquiries", "badges", "overview", "analytics"]);
  }

  return NextResponse.json({ ok: true, id: submissionId });
}
