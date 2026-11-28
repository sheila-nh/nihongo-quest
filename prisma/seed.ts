import { PrismaClient, Prisma } from "@prisma/client";
import { PATTERNS } from "../data/patterns";
import { buildDrill } from "../lib/phrases";
import { render } from "../lib/japanese";

const prisma = new PrismaClient();

async function main() {
  // Validate every drill item can be built before touching the DB
  for (const p of PATTERNS) {
    const like = { form: p.form, cue: p.cue, politeTemplate: p.polite, casualTemplate: p.casual, drillItems: p.items };
    for (const item of p.items) {
      const testItem = p.polite.includes("{ta2}") ? `${item}|${p.items.find((i) => i !== item)}` : item;
      if (!buildDrill(like, testItem)) throw new Error(`Pattern ${p.slug}: drill item "${item}" can't be built`);
    }
  }

  const slugs = PATTERNS.map((p) => p.slug);
  await prisma.pattern.deleteMany({ where: { slug: { notIn: slugs } } });

  for (const [order, p] of PATTERNS.entries()) {
    const data = {
      order, level: p.level, form: p.form, title: p.title, alias: p.alias, meaning: p.meaning, cue: p.cue, note: p.note,
      politeTemplate: p.polite, casualTemplate: p.casual, drillItems: p.items,
    };
    // Upsert keeps learners' progress rows (linked by pattern id) intact on re-seed
    const pattern = await prisma.pattern.upsert({ where: { slug: p.slug }, create: { slug: p.slug, ...data }, update: data });
    await prisma.patternExample.deleteMany({ where: { patternId: pattern.id } });
    for (const [i, ex] of p.examples.entries()) {
      const rendered = { polite: await render(ex.polite), casual: await render(ex.casual) };
      await prisma.patternExample.create({
        data: { patternId: pattern.id, order: i, polite: ex.polite, casual: ex.casual, english: ex.english, rendered: rendered as unknown as Prisma.InputJsonValue },
      });
    }
    console.log(`✓ ${p.level}  ${p.title}`);
  }
  console.log(`Seeded ${PATTERNS.length} patterns.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
