import "server-only";
import nodemailer from "nodemailer";

export type MailMessage = {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
};

export type MailResult = { delivered: true } | { delivered: false; reason: "not-configured" | "send-failed" };

/**
 * Sends booking requests to the owner's inbox over SMTP.
 * Configure with the SMTP_* and BOOKING_* environment variables (see .env.example).
 * Without configuration, requests are logged to the server console in development
 * and refused in production, so a request is never silently lost.
 */
export function mailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.BOOKING_TO);
}

export async function sendBookingMail(message: MailMessage): Promise<MailResult> {
  if (!mailConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[booking] SMTP not configured; request logged instead of emailed:\n" + message.text);
      return { delivered: true };
    }
    console.error("[booking] SMTP_HOST and BOOKING_TO must be set to deliver booking requests.");
    return { delivered: false, reason: "not-configured" };
  }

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
      replyTo: message.replyTo,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
    return { delivered: true };
  } catch (err) {
    console.error("[booking] Failed to send booking email", err);
    return { delivered: false, reason: "send-failed" };
  }
}
