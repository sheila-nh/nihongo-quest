import { prisma } from "@/lib/db";
import { CODE_TTL_MS, RESEND_COOLDOWN_MS, hashCode, newCode } from "@/lib/study";

/** Accounts whose password nobody may reset from the login page (shared demo account) */
const NO_RESET = new Set(["demo@nihongo.quest"]);

/**
 * POST { email } — "Forgot password?": emails a 6-digit code. The answer is always the same, whether or not the email
 * has an account, so nobody can use this page to find out who is registered.
 */
export async function POST(req: Request) {
  const { email } = (await req.json().catch(() => ({}))) as { email?: string };
  const address = String(email ?? "").trim().toLowerCase();
  const ok = Response.json({ ok: true });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || NO_RESET.has(address)) return ok;
  const user = await prisma.user.findUnique({ where: { email: address }, select: { id: true, name: true, disabled: true, passwordReset: { select: { sentAt: true } } } });
  if (!user || user.disabled) return ok;
  if (user.passwordReset && Date.now() - user.passwordReset.sentAt.getTime() < RESEND_COOLDOWN_MS) return ok; // at most one email a minute
  const code = newCode();
  const data = { codeHash: hashCode(user.id, code), expiresAt: new Date(Date.now() + CODE_TTL_MS), attempts: 0, sentAt: new Date() };
  await prisma.passwordReset.upsert({ where: { userId: user.id }, create: { userId: user.id, ...data }, update: data });
  try {
    const { sendMail, resetEmail } = await import("@/lib/mailer");
    const mail = resetEmail(user.name, code);
    await sendMail(address, mail.subject, mail.text);
  } catch (e) {
    console.error("[forgot] email failed:", e);
  }
  return ok;
}
