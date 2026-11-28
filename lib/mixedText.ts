import { render, toRomaji } from "./japanese";
import type { ReplyExtras, TutorReplyRaw } from "./types";
import type { MixedSegment, Rendered } from "./phraseTypes";

/**
 * Pattern titles, notes and formula parts mix English, symbols (〜, +) and Japanese.
 * Each Japanese run gets furigana and romaji so learners who can't read kana or kanji yet can follow.
 */

const JP_RUN = /[぀-ヿ㐀-鿿ｦ-ﾟ々ー、。！？]+/g;
const HAS_JP = /[぀-ヿ㐀-鿿ｦ-ﾟ々]/;

const cache = new Map<string, MixedSegment[]>();

/** In pattern notes a lone 方 follows a verb stem (使い方), so it reads かた, not ほう */
const RUN_OVERRIDES: Record<string, Rendered> = { 方: { ruby: [{ text: "方", reading: "かた" }], romaji: "kata" } };

/** Word splits the tokenizer gets wrong on short fragments (it sees ていただけ as て + いた + だけ) */
const ROMAJI_FIXES: [RegExp, string][] = [
  [/\bte ?ita dakemasen/g, "te itadakemasen"],
  [/\bita dakemasen/g, "itadakemasen"],
  [/\bkotoni\b/g, "koto ni"],
  [/^~tabakari/, "~ta bakari"],
  [/\brisuru\b/g, "ri suru"],
  [/\bsun deru\b/g, "sunderu"],
  [/\bomotsu teru\b/g, "omotteru"],
  [/\btabe rareru\b/g, "taberareru"],
  [/\boishi sou\b/g, "oishisou"],
];
const fixRomaji = (r: string) => ROMAJI_FIXES.reduce((acc, [re, to]) => acc.replace(re, to), r);

async function renderRun(run: string): Promise<Rendered> {
  const hit = RUN_OVERRIDES[run];
  if (hit) return hit;
  const r = await render(run);
  return { ruby: r.ruby, romaji: fixRomaji(r.romaji) };
}

/** Split text into plain parts and rendered Japanese runs (cached: patterns rarely change) */
export async function renderMixed(text: string): Promise<MixedSegment[]> {
  const hit = cache.get(text);
  if (hit) return hit;
  const out: MixedSegment[] = [];
  let last = 0;
  for (const m of text.matchAll(JP_RUN)) {
    const start = m.index!;
    if (!HAS_JP.test(m[0])) continue; // punctuation only: keep as plain text
    if (start > last) out.push({ text: text.slice(last, start) });
    const ja = await renderRun(m[0]);
    // A short kana word quoted on its own (「かがく」) is one word, but the tokenizer may split it (ka gaku)
    const quotedWord = text[start - 1] === "「" && text[start + m[0].length] === "」" && /^[\u3040-\u30ffー]{1,4}$/.test(m[0]);
    out.push({ ja: quotedWord ? { ...ja, romaji: ja.romaji.replace(/\s+/g, "") } : ja });
    last = start + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  const merged = out.reduce<MixedSegment[]>((acc, s) => {
    const prev = acc[acc.length - 1];
    if ("text" in s && prev && "text" in prev) prev.text += s.text;
    else acc.push("text" in s ? { ...s } : s);
    return acc;
  }, []);
  if (cache.size > 2000) cache.clear();
  cache.set(text, merged);
  return merged;
}

/** A short label such as 〜をください as one Rendered line: furigana for the Japanese, romaji like "~o kudasai" */
export async function renderLabel(text: string): Promise<Rendered> {
  const segs = await renderMixed(text);
  const ruby = segs.flatMap((s) => ("ja" in s ? s.ja.ruby : [{ text: s.text }]));
  const romaji = fixRomaji(
    segs
      .map((s) => ("ja" in s ? s.ja.romaji.replace(/[.。]$/, "") : s.text.replace(/〜/g, "~").replace(/（/g, " (").replace(/）/g, ")")))
      .join("")
      .replace(/\s+/g, " ")
      .trim(),
  );
  return { ruby, romaji };
}

/** A hint chip: a short chip written only in kana (からあげ) is one word, but the tokenizer may split it (kara age) */
export async function renderChip(text: string): Promise<Rendered> {
  const r = await renderLabel(text);
  return /^[\u3040-\u30ffー]{1,5}$/.test(text) ? { ...r, romaji: r.romaji.replace(/\s+/g, "") } : r;
}

/** Romaji and furigana for the fixed (non-placeholder) parts of formula templates */
export async function renderTemplateParts(...templates: string[]): Promise<Record<string, Rendered>> {
  const parts = new Set(templates.flatMap((t) => t.split(/\{\w+\}/).filter((p) => HAS_JP.test(p))));
  const out: Record<string, Rendered> = {};
  for (const p of parts) out[p] = await renderLabel(p);
  return out;
}

/** Furigana and romaji for a reply's correction, tip and vocabulary, so learners who can't read kanji can follow */
export async function replyExtras(r: Pick<TutorReplyRaw, "correction" | "tip" | "vocab">): Promise<ReplyExtras> {
  const [correctedRendered, explanationRendered, tipRendered, vocabRomaji] = await Promise.all([
    r.correction.corrected ? render(r.correction.corrected) : undefined,
    r.correction.explanation ? renderMixed(r.correction.explanation) : undefined,
    r.tip ? renderMixed(r.tip) : undefined,
    // One word: romanise the written form (kanji parse as one word, kana alone may get split) and drop the spaces
    Promise.all(r.vocab.map((v) => toRomaji(v.word || v.reading).then((x) => x.replace(/\s+/g, ""), () => ""))),
  ]);
  return { correctedRendered, explanationRendered, tipRendered, vocabRomaji };
}
