import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CODE_MAX_ATTEMPTS, hashCode } from "@/lib/study";

/** Check the 6-digit email code */
export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const { code } = (await req.json().catch(() => ({}))) as { code?: string };
  const p = await prisma.studyParticipant.findUnique({ where: { userId } });
  if (!p) return Response.json({ error: "Not in the study." }, { status: 404 });
  if (p.emailVerifiedAt) return Response.json({ ok: true });
  if (!p.codeHash || !p.codeExpiresAt || p.codeExpiresAt < new Date()) {
    return Response.json({ error: "This code has expired. Please send a new one." }, { status: 400 });
  }
  if (p.codeAttempts >= CODE_MAX_ATTEMPTS) {
    return Response.json({ error: "Too many tries. Please send a new code." }, { status: 429 });
  }
  const clean = String(code ?? "").replace(/\D/g, "");
  if (clean.length !== 6 || hashCode(userId, clean) !== p.codeHash) {
    await prisma.studyParticipant.update({ where: { userId }, data: { codeAttempts: { increment: 1 } } });
    return Response.json({ error: "That code isn't right. Please check the email and try again." }, { status: 400 });
  }
  await prisma.studyParticipant.update({ where: { userId }, data: { emailVerifiedAt: new Date(), codeHash: null, codeExpiresAt: null } });
  return Response.json({ ok: true });
}
