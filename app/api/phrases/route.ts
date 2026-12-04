import { connection } from "next/server";
import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { PatternSummary } from "@/lib/phraseTypes";
import { renderLabel } from "@/lib/mixedText";
import { allowedStudySlugs } from "@/lib/studyPlan";

export async function GET() {
  await connection();
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  // During the study: only the patterns of the days started so far
  const allowed = await allowedStudySlugs(userId);
  const patterns = await prisma.pattern.findMany({
    where: { published: true, ...(allowed ? { slug: { in: [...allowed] } } : {}) },
    orderBy: { order: "asc" },
    include: { progress: { where: { userId } } },
  });
  const list: PatternSummary[] = await Promise.all(patterns.map(async (p) => ({
    slug: p.slug,
    level: p.level,
    title: p.title,
    titleRendered: await renderLabel(p.title),
    alias: p.alias,
    meaning: p.meaning,
    attempts: p.progress[0]?.attempts ?? 0,
    correct: p.progress[0]?.correct ?? 0,
  })));
  return Response.json(list);
}
