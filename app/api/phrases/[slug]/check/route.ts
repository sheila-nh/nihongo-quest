import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { recordActivity } from "@/lib/activity";
import { matchSpeech } from "@/lib/match";
import { render } from "@/lib/japanese";
import { buildDrill, checkAnswer } from "@/lib/phrases";
import { sanitizeSettings } from "@/lib/settings";
import type { CheckDTO } from "@/lib/phraseTypes";
import { logStudyEvent } from "@/lib/studyLog";

export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const { slug } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { item?: string; answer?: string; spoken?: boolean };
  const answer = body.answer?.trim().slice(0, 200);
  if (!body.item || !answer) return Response.json({ error: "item and answer are required" }, { status: 400 });

  const [p, user] = await Promise.all([prisma.pattern.findFirst({ where: { slug, published: true } }), prisma.user.findUnique({ where: { id: userId } })]);
  if (!p || !user) return Response.json({ error: "Not found" }, { status: 404 });
  const d = buildDrill(p, body.item);
  if (!d) return Response.json({ error: "Unknown drill item" }, { status: 400 });

  const result = await checkAnswer(d.answer, sanitizeSettings(user.settings).register, answer);

  // Spoken answer that is close but not exact: likely a recognition slip — let them try again, don't count it
  if (body.spoken && !result.correct) {
    const [a, b] = await Promise.all([matchSpeech(result.expected, answer), matchSpeech(result.other, answer)]);
    const match = a.score >= b.score ? a : b;
    if (match.score >= 0.7) {
      const [expected, other] = await Promise.all([render(result.expected), render(result.other)]);
      const prev = await prisma.patternProgress.findUnique({ where: { userId_patternId: { userId, patternId: p.id } } });
      const dto: CheckDTO = { ...result, almost: true, match, rendered: { expected, other }, attempts: prev?.attempts ?? 0, correctCount: prev?.correct ?? 0 };
      await logStudyEvent(userId, "drill", { slug, item: body.item, correct: false, spoken: true, almost: true });
      return Response.json(dto);
    }
  }
  const [progress] = await Promise.all([
    prisma.patternProgress.upsert({
      where: { userId_patternId: { userId, patternId: p.id } },
      create: { userId, patternId: p.id, attempts: 1, correct: result.correct ? 1 : 0, lastPracticed: new Date() },
      update: { attempts: { increment: 1 }, correct: { increment: result.correct ? 1 : 0 }, lastPracticed: new Date() },
    }),
    recordActivity(userId, "drills"),
    logStudyEvent(userId, "drill", { slug, item: body.item, correct: result.correct, spoken: !!body.spoken, almost: false }),
  ]);
  const [expected, other] = await Promise.all([render(result.expected), render(result.other)]);
  const dto: CheckDTO = { ...result, rendered: { expected, other }, attempts: progress.attempts, correctCount: progress.correct };
  return Response.json(dto);
}
