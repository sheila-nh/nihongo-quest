import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ENGLISH_READING, JAPANESE_LEVELS, isEligible, nextGroup, type Screening } from "@/lib/study";

/** Screening answers → eligible (gets a schedule group) or not (normal app, data not analysed) */
export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const body = (await req.json().catch(() => ({}))) as Partial<Screening>;
  if (!JAPANESE_LEVELS.includes(body.japaneseLevel as never) || !ENGLISH_READING.includes(body.englishReading as never)) {
    return Response.json({ error: "Please answer both questions." }, { status: 400 });
  }
  const p = await prisma.studyParticipant.findUnique({ where: { userId } });
  if (!p?.consentAt) return Response.json({ error: "Please give consent first." }, { status: 400 });
  if (p.eligible !== null) return Response.json({ eligible: p.eligible });
  const screening = { japaneseLevel: body.japaneseLevel, englishReading: body.englishReading } as Screening;
  const eligible = isEligible(screening, p.site);
  await prisma.studyParticipant.update({
    where: { userId },
    data: { screening, eligible, group: eligible ? await nextGroup(p.site) : null },
  });
  return Response.json({ eligible });
}
