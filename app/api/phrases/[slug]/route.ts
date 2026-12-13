import { connection } from "next/server";
import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { PatternDetail, Rendered } from "@/lib/phraseTypes";
import { renderLabel, renderMixed, renderTemplateParts } from "@/lib/mixedText";
import { allowedStudySlugs } from "@/lib/studyPlan";
import { kotobaFor } from "@/lib/phrases";
import { render } from "@/lib/japanese";

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  await connection();
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const { slug } = await ctx.params;
  const allowed = await allowedStudySlugs(userId);
  if (allowed && !allowed.has(slug)) return Response.json({ error: "During the study, this opens after you finish day 5." }, { status: 403 });
  const p = await prisma.pattern.findFirst({
    where: { slug, published: true },
    include: { examples: { orderBy: { order: "asc" } }, progress: { where: { userId } } },
  });
  if (!p) return Response.json({ error: "Not found" }, { status: 404 });
  const detail: PatternDetail = {
    slug: p.slug, level: p.level, title: p.title, titleRendered: await renderLabel(p.title), alias: p.alias, meaning: p.meaning, form: p.form, note: p.note, noteRendered: await renderMixed(p.note),
    politeTemplate: p.politeTemplate, casualTemplate: p.casualTemplate, formulaParts: await renderTemplateParts(p.politeTemplate, p.casualTemplate),
    attempts: p.progress[0]?.attempts ?? 0, correct: p.progress[0]?.correct ?? 0,
    kotoba: await Promise.all(kotobaFor(p).map(async (k) => ({ ...k, rendered: await render(k.form) }))),
    examples: p.examples.map((e) => ({
      polite: e.polite, casual: e.casual, english: e.english,
      rendered: e.rendered as unknown as { polite: Rendered; casual: Rendered },
    })),
  };
  return Response.json(detail);
}
