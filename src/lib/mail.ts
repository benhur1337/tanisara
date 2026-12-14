import "server-only";
import nodemailer from "nodemailer";
import type { FormSubmissionData } from "papacms-core";

/**
 * Emails each form submission (booking requests) to the owner's inbox.
 * Configure with the SMTP_* and BOOKING_* environment variables (see
 * .env.example). Submissions are always stored in the database first, so
 * without email configured they are still in the dashboard; here they are
 * only logged.
 */
function mailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.BOOKING_TO);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function display(value: string | boolean): string {
  if (value === true) return "✓";
  if (value === false) return "–";
  return value || "–";
}

export async function notifySubmission(formName: string, data: FormSubmissionData): Promise<void> {
  const rows = Object.entries(data);
  const subject = `คำขอใหม่ / New request: ${formName}`;
  const text = [
    `${formName}`,
    "",
    ...rows.map(([label, value]) => `${label}: ${display(value)}`),
    "",
    "ดูคำขอทั้งหมดได้ที่ /admin/dashboard · All requests are in /admin/dashboard",
  ].join("\n");

  if (!mailConfigured()) {
    console.info(`[forms] Email not configured; submission stored in the database:\n${text}`);
    return;
  }

  const html = `<h2 style="font-family:Helvetica,Arial,sans-serif">${escapeHtml(formName)}</h2>
<table style="font-family:Helvetica,Arial,sans-serif;border-collapse:collapse">
${rows
  .map(
    ([label, value]) =>
      `<tr><th align="left" style="padding:6px 12px 6px 0;border-bottom:1px solid #c4c4c6">${escapeHtml(label)}</th><td style="padding:6px 0;border-bottom:1px solid #c4c4c6;white-space:pre-line">${escapeHtml(display(value))}</td></tr>`,
  )
  .join("\n")}
</table>`;

  // Reply straight to the guest when they gave an email address.
  const replyTo = rows
    .map(([, value]) => (typeof value === "string" ? value : ""))
    .find((value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));

  const port = Number(process.env.SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });

  try {
    await transport.sendMail({
      from: process.env.BOOKING_FROM || process.env.SMTP_USER,
      to: process.env.BOOKING_TO,
      replyTo,
      subject,
      text,
      html,
    });
  } catch (error) {
    // Already stored; the owner still sees it in the dashboard.
    console.error("[forms] Submission stored, but the notification email failed", error);
  }
}
