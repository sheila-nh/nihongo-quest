import nodemailer from "nodemailer";

/**
 * Study emails (confirmation codes, reminders) from a dedicated Gmail account over SMTP.
 * SMTP_USER = the Gmail address, SMTP_PASS = its app password (Google account → Security → App passwords).
 * Without them (local development) the email is printed to the server log instead of being sent.
 */
const user = process.env.SMTP_USER;
const pass = process.env.SMTP_PASS;
const transport =
  user && pass
    ? nodemailer.createTransport({ host: process.env.SMTP_HOST || "smtp.gmail.com", port: Number(process.env.SMTP_PORT) || 465, secure: true, auth: { user, pass } })
    : null;

export async function sendMail(to: string, subject: string, text: string): Promise<void> {
  if (!transport) {
    console.info(`[mail] (SMTP not configured, not sent) to=${to} subject="${subject}"\n${text}`);
    return;
  }
  await transport.sendMail({ from: `"Nihongo Quest" <${user}>`, to, subject, text });
}

export function codeEmail(name: string, code: string) {
  return {
    subject: `Your Nihongo Quest code: ${code}`,
    text: `Hi ${name},\n\nYour confirmation code is: ${code}\n\nType it in the app to continue. The code is valid for 15 minutes.\n\nIf you didn't create an account, you can ignore this email.\n\nNihongo Quest`,
  };
}
