import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { CODE_MAX_ATTEMPTS, hashCode } from "@/lib/study";

const WRONG = "That code isn't right or has expired. Please check the email, or ask for a new code.";

/** POST { email, code, password } — set a new password with the emailed code (then the client signs in) */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { email?: string; code?: string; password?: string };
  const address = String(body.email ?? "").trim().toLowerCase();
  const code = String(body.code ?? "").replace(/\D/g, "");
  const password = String(body.password ?? "");
  if (password.length < 8) return Response.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  const user = await prisma.user.findUnique({ where: { email: address }, select: { id: true, disabled: true, passwordReset: true } });
  const r = user?.passwordReset;
  if (!user || user.disabled || !r || r.expiresAt < new Date()) return Response.json({ error: WRONG }, { status: 400 });
  if (r.attempts >= CODE_MAX_ATTEMPTS) return Response.json({ error: "Too many tries. Please ask for a new code." }, { status: 429 });
  if (code.length !== 6 || hashCode(user.id, code) !== r.codeHash) {
    await prisma.passwordReset.update({ where: { userId: user.id }, data: { attempts: { increment: 1 } } });
    return Response.json({ error: WRONG }, { status: 400 });
  }
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { password: await bcrypt.hash(password, 10) } }),
    prisma.passwordReset.delete({ where: { userId: user.id } }),
  ]);
  return Response.json({ ok: true });
}
