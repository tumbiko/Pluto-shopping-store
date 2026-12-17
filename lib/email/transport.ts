import nodemailer from "nodemailer";

/**
 * Gmail sender shared by order emails and the contact form.
 *   EMAIL_USER          the Gmail address that sends
 *   EMAIL_APP_PASSWORD  16-letter Google App Password
 * Returns null when not configured, so callers can skip sending.
 */
export function getMailTransport() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  return {
    user,
    transport: nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass: pass.replace(/\s+/g, "") },
    }),
  };
}

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
