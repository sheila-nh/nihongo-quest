import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";

/** Record informed consent (all four boxes must be ticked; checked on the client and here) */
export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const { agree } = (await req.json().catch(() => ({}))) as { agree?: boolean[] };
  if (!Array.isArray(agree) || agree.length !== 4 || !agree.every(Boolean)) {
    return Response.json({ error: "Please tick all four boxes to take part." }, { status: 400 });
  }
  const p = await prisma.studyParticipant.findUnique({ where: { userId } });
  if (!p?.emailVerifiedAt) return Response.json({ error: "Please confirm your email first." }, { status: 400 });
  if (!p.consentAt) await prisma.studyParticipant.update({ where: { userId }, data: { consentAt: new Date() } });
  return Response.json({ ok: true });
}
