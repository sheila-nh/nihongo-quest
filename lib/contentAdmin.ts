import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { buildDrill } from "./phrases";
import { render } from "./japanese";
import { NOUNS, VERBS } from "@/data/verbs";
import {
  LEVEL_FORM,
  PATTERN_FORMS,
  PLACEHOLDERS,
  type AdminPatternDetail,
  type AdminPatternRow,
  type DrillPreview,
  type PatternDraft,
  type PreviewDTO,
  type VocabDTO,
} from "./contentTypes";

const MAX = { slug: 60, title: 40, alias: 60, meaning: 160, cue: 160, note: 600, template: 80, example: 200, items: 30, examples: 10 };

/** Coerce an unknown request body into a draft (types only; validation is separate) */
export function toDraft(raw: unknown): PatternDraft {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const examples = Array.isArray(r.examples) ? r.examples : [];
  return {
    slug: str(r.slug).toLowerCase(),
    level: Number.isInteger(r.level) ? (r.level as number) : Number(r.level),
    form: str(r.form) as PatternDraft["form"],
    title: str(r.title),
    alias: str(r.alias),
    meaning: str(r.meaning),
    cue: str(r.cue),
    note: str(r.note),
    politeTemplate: str(r.politeTemplate),
    casualTemplate: str(r.casualTemplate),
    drillItems: Array.isArray(r.drillItems) ? [...new Set(r.drillItems.map(str).filter(Boolean))] : [],
    examples: examples.map((e) => {
      const x = (e && typeof e === "object" ? e : {}) as Record<string, unknown>;
      return { polite: str(x.polite), casual: str(x.casual), english: str(x.english) };
    }),
  };
}

/** The drill for one item, pairing it with the next item for 〜たり〜たり ({ta2}), exactly like the seed check */
function drillFor(d: PatternDraft, item: string) {
  const like = { form: d.form, cue: d.cue, politeTemplate: d.politeTemplate, casualTemplate: d.casualTemplate, drillItems: d.drillItems };
  const usesTa2 = d.politeTemplate.includes("{ta2}") || d.casualTemplate.includes("{ta2}");
  const other = d.drillItems.find((i) => i !== item);
  return buildDrill(like, usesTa2 && other ? `${item}|${other}` : item);
}

/** Check a draft and build a drill preview for every item. `isNew` also checks the slug is free. */
export async function previewDraft(d: PatternDraft, isNew: boolean): Promise<PreviewDTO> {
  const errors: string[] = [];
  const warnings: string[] = [];
  const need = (v: string, label: string, max: number) => {
    if (!v) errors.push(`${label} is required.`);
    else if (v.length > max) errors.push(`${label} must be at most ${max} characters.`);
  };

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug)) errors.push("Slug: lowercase letters, numbers and single hyphens only (e.g. te-kudasai).");
  else if (d.slug.length > MAX.slug) errors.push(`Slug must be at most ${MAX.slug} characters.`);
  else if (isNew && ["new", "preview"].includes(d.slug)) errors.push(`“${d.slug}” is reserved; choose another slug.`);
  else if (isNew && (await prisma.pattern.findUnique({ where: { slug: d.slug }, select: { id: true } }))) errors.push(`Slug “${d.slug}” is already used.`);

  if (!Number.isInteger(d.level) || d.level < 0 || d.level > 8) errors.push("Level must be 0–8.");
  if (!PATTERN_FORMS.includes(d.form)) errors.push("Choose a verb form.");
  else if (Number.isInteger(d.level) && LEVEL_FORM[d.level] && LEVEL_FORM[d.level] !== d.form)
    warnings.push(`Level ${d.level} is normally built on the ${LEVEL_FORM[d.level]} form; this pattern uses ${d.form}.`);

  need(d.title, "Title", MAX.title);
  if (d.alias.length > MAX.alias) errors.push(`Alias must be at most ${MAX.alias} characters.`);
  if (!d.alias) warnings.push("No alias: the Pattern dropdown will show the meaning instead.");
  need(d.meaning, "Meaning", MAX.meaning);
  need(d.cue, "Drill prompt", MAX.cue);
  if (d.cue && !d.cue.includes("~")) warnings.push("The drill prompt has no “~”, so it will be the same for every item.");
  if (d.note.length > MAX.note) errors.push(`Note must be at most ${MAX.note} characters.`);

  for (const [label, tpl] of [["Polite formula", d.politeTemplate], ["Casual formula", d.casualTemplate]] as const) {
    need(tpl, label, MAX.template);
    const used = [...tpl.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    const unknown = used.filter((u) => !(PLACEHOLDERS as readonly string[]).includes(u));
    if (unknown.length) errors.push(`${label}: unknown placeholder ${unknown.map((u) => `{${u}}`).join(", ")}.`);
    if (tpl && !used.length) errors.push(`${label} needs a placeholder such as {te} or {noun}.`);
    if (d.form === "noun" && used.some((u) => u !== "noun")) errors.push(`${label}: noun patterns can only use {noun}.`);
    if (d.form !== "noun" && used.includes("noun")) errors.push(`${label}: {noun} only works in noun patterns (level 0).`);
  }

  if (!d.drillItems.length) errors.push("Pick at least one drill item.");
  else if (d.drillItems.length < 3) warnings.push("Fewer than 3 drill items: the drill will repeat quickly.");
  if (d.drillItems.length > MAX.items) errors.push(`At most ${MAX.items} drill items.`);

  if (!d.examples.length) errors.push("Add at least one example.");
  if (d.examples.length > MAX.examples) errors.push(`At most ${MAX.examples} examples.`);
  d.examples.forEach((e, i) => {
    if (!e.polite || !e.casual || !e.english) errors.push(`Example ${i + 1}: polite, casual and English are all required.`);
    if ([e.polite, e.casual, e.english].some((t) => t.length > MAX.example)) errors.push(`Example ${i + 1}: each line must be at most ${MAX.example} characters.`);
  });

  const drills: DrillPreview[] = [];
  const templatesOk = !errors.some((e) => /formula|placeholder|verb form/i.test(e));
  if (templatesOk) {
    for (const item of d.drillItems) {
      const dr = drillFor(d, item);
      if (!dr) errors.push(`Drill item “${item}” can't be used with this form or formula.`);
      else drills.push({ item, cue: dr.cue, pieces: dr.pieces, polite: dr.answer.polite, casual: dr.answer.casual });
    }
  }
  return { errors, warnings, drills };
}

/** Patterns for the admin list, in display order, with how many learners practise each */
export async function listPatterns(): Promise<AdminPatternRow[]> {
  const [patterns, learners] = await Promise.all([
    prisma.pattern.findMany({ orderBy: { order: "asc" }, include: { _count: { select: { examples: true } } } }),
    prisma.patternProgress.groupBy({ by: ["patternId"], where: { attempts: { gt: 0 } }, _count: { _all: true } }),
  ]);
  const byPattern = new Map(learners.map((l) => [l.patternId, l._count._all]));
  return patterns.map((p) => ({
    slug: p.slug,
    order: p.order,
    level: p.level,
    form: p.form,
    title: p.title,
    alias: p.alias,
    meaning: p.meaning,
    published: p.published,
    editedAt: p.editedAt?.toISOString() ?? null,
    examples: p._count.examples,
    drillItems: p.drillItems.length,
    learners: byPattern.get(p.id) ?? 0,
  }));
}

export async function patternDetail(slug: string): Promise<AdminPatternDetail | null> {
  const p = await prisma.pattern.findUnique({ where: { slug }, include: { examples: { orderBy: { order: "asc" } } } });
  if (!p) return null;
  const learners = await prisma.patternProgress.count({ where: { patternId: p.id, attempts: { gt: 0 } } });
  return {
    draft: {
      slug: p.slug,
      level: p.level,
      form: p.form as PatternDraft["form"],
      title: p.title,
      alias: p.alias,
      meaning: p.meaning,
      cue: p.cue,
      note: p.note,
      politeTemplate: p.politeTemplate,
      casualTemplate: p.casualTemplate,
      drillItems: p.drillItems,
      examples: p.examples.map((e) => ({ polite: e.polite, casual: e.casual, english: e.english })),
    },
    published: p.published,
    editedAt: p.editedAt?.toISOString() ?? null,
    learners,
  };
}

/** Save a validated draft (create or update) and re-render the examples' furigana and romaji */
export async function saveDraft(d: PatternDraft, isNew: boolean) {
  const rendered = await Promise.all(d.examples.map(async (e) => ({ polite: await render(e.polite), casual: await render(e.casual) })));
  const data = {
    level: d.level,
    form: d.form,
    title: d.title,
    alias: d.alias,
    meaning: d.meaning,
    cue: d.cue,
    note: d.note,
    politeTemplate: d.politeTemplate,
    casualTemplate: d.casualTemplate,
    drillItems: d.drillItems,
    editedAt: new Date(),
  };
  await prisma.$transaction(async (tx) => {
    let id: string;
    if (isNew) {
      // A new pattern goes after the last pattern of its level
      const last = await tx.pattern.findFirst({ where: { level: { lte: d.level } }, orderBy: { order: "desc" }, select: { order: true } });
      const order = (last?.order ?? -1) + 1;
      await tx.pattern.updateMany({ where: { order: { gte: order } }, data: { order: { increment: 1 } } });
      id = (await tx.pattern.create({ data: { slug: d.slug, order, published: false, ...data } })).id;
    } else {
      id = (await tx.pattern.update({ where: { slug: d.slug }, data })).id;
      await tx.patternExample.deleteMany({ where: { patternId: id } });
    }
    await tx.patternExample.createMany({
      data: d.examples.map((e, i) => ({ patternId: id, order: i, polite: e.polite, casual: e.casual, english: e.english, rendered: rendered[i] as unknown as Prisma.InputJsonValue })),
    });
  });
}

/** Move a pattern up or down within its level (swaps the display order with its neighbour) */
export async function movePattern(slug: string, dir: -1 | 1): Promise<boolean> {
  const p = await prisma.pattern.findUnique({ where: { slug }, select: { id: true, order: true, level: true } });
  if (!p) return false;
  const neighbour = await prisma.pattern.findFirst({
    where: { level: p.level, order: dir < 0 ? { lt: p.order } : { gt: p.order } },
    orderBy: { order: dir < 0 ? "desc" : "asc" },
    select: { id: true, order: true },
  });
  if (!neighbour) return true; // already first / last in its level
  await prisma.$transaction([
    prisma.pattern.update({ where: { id: p.id }, data: { order: neighbour.order, editedAt: new Date() } }),
    prisma.pattern.update({ where: { id: neighbour.id }, data: { order: p.order } }),
  ]);
  return true;
}

/** Verbs (with the forms each can make) and nouns that drill items can be picked from */
export function vocab(): VocabDTO {
  return {
    verbs: VERBS.map((v) => ({ dict: v.dict, en: v.en, forms: { masu: v.masu, te: v.te, nai: v.nai, ta: v.ta, dict: v.dict, pot: v.pot, vol: v.vol, ba: v.ba } })),
    nouns: NOUNS,
  };
}
