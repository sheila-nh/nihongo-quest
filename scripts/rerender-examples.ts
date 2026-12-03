/**
 * Re-render the stored furigana/romaji of Yasashii Phrase examples (PatternExample.rendered) with the current
 * lib/japanese.ts, after reading fixes. Only the `rendered` column of examples that changed is written: example
 * text, patterns, progress and admin edits are untouched (unlike `npm run seed`, which rewrites everything).
 *
 * Usage: npm run rerender:examples              (dry run: lists what would change)
 *        npm run rerender:examples -- --apply   (writes)
 * Another database (e.g. the deployed one): DATABASE_URL=<url> npm run rerender:examples -- --apply
 */
import { PrismaClient, type Prisma } from "@prisma/client";
import { render } from "../lib/japanese";

const prisma = new PrismaClient();
const apply = process.argv.includes("--apply");

type Rendered = Record<"polite" | "casual", { romaji?: string; ruby?: { text: string; reading?: string }[] } | undefined>;
// Postgres jsonb reorders keys, so compare the content rather than the JSON text
const key = (r: Rendered | null) =>
  JSON.stringify((["polite", "casual"] as const).map((g) => [r?.[g]?.romaji, (r?.[g]?.ruby ?? []).map((x) => [x.text, x.reading ?? null])]));

async function main() {
  const examples = await prisma.patternExample.findMany({ include: { pattern: { select: { slug: true } } } });
  let changed = 0;
  for (const e of examples) {
    const now = { polite: await render(e.polite), casual: await render(e.casual) };
    if (key(now as Rendered) === key(e.rendered as Rendered | null)) continue;
    changed++;
    console.log(`${e.pattern.slug} | ${e.polite} → ${now.polite.romaji} / ${now.casual.romaji}`);
    if (apply) await prisma.patternExample.update({ where: { id: e.id }, data: { rendered: now as unknown as Prisma.InputJsonValue } });
  }
  console.log(`${changed} of ${examples.length} examples ${apply ? "updated" : "would change (dry run; add -- --apply to write)"}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
