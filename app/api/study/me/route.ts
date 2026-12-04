import { connection } from "next/server";
import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { stageOf } from "@/lib/study";

/** The signed-in user's study onboarding stage ("none" for accounts outside the study) */
export async function GET() {
  await connection();
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const p = await prisma.studyParticipant.findUnique({ where: { userId }, include: { user: { select: { email: true, name: true } } } });
  return Response.json({ stage: stageOf(p), email: p?.user.email ?? null, name: p?.user.name ?? null, group: p?.group ?? null });
}
