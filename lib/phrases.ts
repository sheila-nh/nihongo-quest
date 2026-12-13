import { NOUNS, VERBS, type VerbData } from "@/data/verbs";
import { toHiragana, toRomajiPlain } from "./japanese";
import type { Register } from "./settings";

export type PatternLike = {
  form: string;
  cue: string;
  politeTemplate: string;
  casualTemplate: string;
  drillItems: string[];
};

const verbByDict = new Map(VERBS.map((v) => [v.dict, v]));
const nounByJa = new Map(NOUNS.map((n) => [n.ja, n]));

/** Casual contraction of the て-form: 食べて→食べちゃ / 飲んで→飲んじゃ */
const cha = (te: string) => (te.endsWith("で") ? te.slice(0, -1) + "じゃ" : te.slice(0, -1) + "ちゃ");

function slots(v: VerbData, v2?: VerbData): Record<string, string> {
  return {
    dict: v.dict, masu: v.masu, te: v.te, nai: v.nai, naiStem: v.nai.slice(0, -2), ta: v.ta,
    pot: v.pot, potStem: v.pot.slice(0, -1), vol: v.vol, ba: v.ba,
    cha: cha(v.te), chau: cha(v.te) + "った", ta2: v2?.ta ?? "",
  };
}

const fill = (tpl: string, s: Record<string, string>) => tpl.replace(/\{(\w+)\}/g, (_, k) => s[k] ?? "");

/** The ready-made form we show the learner for this pattern's verb form */
function shownForm(form: string, v: VerbData): string {
  const map: Record<string, string> = { masu: v.masu, te: v.te, nai: v.nai, ta: v.ta, dict: v.dict, pot: v.pot, vol: v.vol, ba: v.ba };
  return map[form] ?? v.dict;
}

/**
 * English "-ing" for cues like "I came without ~ing": the first word of each alternative ("book / reserve" →
 * "booking / reserving", "take a photo" → "taking a photo", "use" → "using", "swim" → "swimming").
 */
const DOUBLE = new Set(["swim", "sit", "get", "put", "run", "stop", "shop", "plan", "begin", "forget"]);
function gerund(en: string): string {
  return en
    .split(" / ")
    .map((alt) => {
      const [w, ...rest] = alt.split(" ");
      const ing = DOUBLE.has(w) ? w + w.slice(-1) + "ing" : w.endsWith("ie") ? w.slice(0, -2) + "ying" : /[^e]e$/.test(w) && w !== "be" ? w.slice(0, -1) + "ing" : w + "ing";
      return [ing, ...rest].join(" ");
    })
    .join(" / ");
}

/** Template slots → the form shown to the learner (stems and contractions are shown as their full form) */
const SLOT_FORM: Record<string, string> = { naiStem: "nai", potStem: "pot", cha: "te", chau: "te", ta2: "ta" };
const FORM_SHORT: Record<string, string> = { masu: "ます-stem", dict: "dictionary form", te: "て-form", nai: "ない-form", ta: "た-form", pot: "can-form", vol: "let's-form", ba: "ば-form" };

/** The verb forms a pattern's answers use, the pattern's own form first */
function formsUsed(p: PatternLike): string[] {
  const out = [p.form];
  for (const m of (p.politeTemplate + p.casualTemplate).matchAll(/\{(\w+)\}/g)) {
    const f = SLOT_FORM[m[1]] ?? m[1];
    if (f !== "noun" && !out.includes(f)) out.push(f);
  }
  return out;
}

export type DrillItem = {
  item: string; // verb dict form or noun (or "verb1|verb2" for たり)
  cue: string; // English prompt
  pieces: { label: string; form: string }[]; // ready-made forms shown to the learner
};

export type DrillAnswer = { polite: string; casual: string };

/** Build drill prompt + expected answers for one item; null if the item can't be used */
export function buildDrill(p: PatternLike, item: string): (DrillItem & { answer: DrillAnswer }) | null {
  const d = buildDrillRaw(p, item);
  return d && { ...d, cue: d.cue.charAt(0).toUpperCase() + d.cue.slice(1) };
}

function buildDrillRaw(p: PatternLike, item: string): (DrillItem & { answer: DrillAnswer }) | null {
  if (p.form === "noun") {
    const n = nounByJa.get(item);
    if (!n) return null;
    return {
      item,
      cue: p.cue.replace("~", n.en),
      pieces: [{ label: n.en, form: n.ja }],
      answer: { polite: fill(p.politeTemplate, { noun: n.ja }), casual: fill(p.casualTemplate, { noun: n.ja }) },
    };
  }
  const [d1, d2] = item.split("|");
  const v = verbByDict.get(d1);
  const v2 = d2 ? verbByDict.get(d2) : undefined;
  if (!v || (d2 && !v2)) return null;
  const s = slots(v, v2);
  const answer = { polite: fill(p.politeTemplate, s), casual: fill(p.casualTemplate, s) };
  if (Object.values(answer).some((a) => a.includes("undefined")) || (p.form === "pot" && !v.pot) || (p.form === "vol" && !v.vol)) return null;
  let cue = p.cue.replace("~ing", gerund(v.en)).replace("~", v.en);
  if (v2) {
    cue = cue.replace("~ing", gerund(v2.en)).replace("~", v2.en);
    return { item, cue, pieces: [{ label: v.en, form: shownForm(p.form, v) }, { label: v2.en, form: shownForm(p.form, v2) }], answer };
  }
  // Every form the polite and casual answers need is shown ready-made (learners never conjugate): 〜ましょう shows
  // the ます-stem and the let's-form, 〜ましたっけ the ます-stem and the た-form. One form → just the meaning as label.
  const used = formsUsed(p);
  const pieces = used.map((f) => ({ label: used.length > 1 ? `${v.en} · ${FORM_SHORT[f] ?? f}` : v.en, form: shownForm(f, v) }));
  return { item, cue, pieces, answer };
}

/** Pick a random drill item (avoiding `exclude`), pairing two verbs for 〜たり〜たり */
/**
 * Next drill, "shuffled deck" style: only items not yet `seen` this round are picked.
 * When every item has been seen a new round starts, never beginning with the item just shown (`exclude`).
 */
export function randomDrill(p: PatternLike & { politeTemplate: string }, exclude?: string, seen: string[] = []) {
  const base = (s: string) => s.split("|")[0];
  const last = exclude ? base(exclude) : undefined;
  const seenSet = new Set(seen.map(base));
  const fresh = p.drillItems.filter((i) => !seenSet.has(i));
  const items = fresh.length ? fresh : p.drillItems.length > 1 ? p.drillItems.filter((i) => i !== last) : p.drillItems;
  const pick = () => items[Math.floor(Math.random() * items.length)];
  for (let tries = 0; tries < 10; tries++) {
    let item = pick();
    if (p.politeTemplate.includes("{ta2}")) {
      const others = p.drillItems.filter((i) => i !== item);
      item = `${item}|${others[Math.floor(Math.random() * others.length)]}`;
    }
    const d = buildDrill(p, item);
    if (d) return d;
  }
  return null;
}

/**
 * The lesson's 3 kotoba (new words): the first usable drill items, the same for everyone, with the ready-made form
 * and meaning the drill shows. The drill round then starts with these three (see drillFor).
 */
export function kotobaFor(p: PatternLike & { politeTemplate: string }): { item: string; form: string; label: string }[] {
  const out: { item: string; form: string; label: string }[] = [];
  for (const i of p.drillItems) {
    if (out.length >= 3) break;
    const d = buildDrill(p, pairFor(p, i));
    if (!d) continue;
    // A kotoba is the word itself, not the drill's ready-made form: verbs in the dictionary form with "to …"
    // (食べる "to eat", not 食べ "eat · ます-stem"), nouns without the cue's preposition (カード "card", not "by card")
    const v = verbByDict.get(i);
    if (v) out.push({ item: i, form: v.dict, label: `to ${v.en}` });
    else out.push({ item: i, form: d.pieces[0].form, label: d.pieces[0].label.replace(/^(by|in) /, "") });
  }
  return out;
}

/** 〜たり〜たり needs two verbs: pair the item with another one */
function pairFor(p: PatternLike & { politeTemplate: string }, item: string): string {
  if (!p.politeTemplate.includes("{ta2}")) return item;
  const others = p.drillItems.filter((i) => i !== item);
  return `${item}|${others[Math.floor(Math.random() * others.length)] ?? item}`;
}

/** A drill for one chosen item (a kotoba), or null if it can't be built */
export function drillFor(p: PatternLike & { politeTemplate: string }, item: string) {
  return p.drillItems.includes(item) ? buildDrill(p, pairFor(p, item)) : null;
}

// ---------- answer checking ----------

const PUNCT = /[\s。、．，！？!?.,・~〜「」『』"'’`\-ー_]/g;

/** Canonical romaji so hepburn/kunrei/long-vowel spelling differences don't matter */
function canonRomaji(s: string): string {
  return (
    s
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[āâ]/g, "a").replace(/[īî]/g, "i").replace(/[ūû]/g, "u").replace(/[ēê]/g, "e").replace(/[ōô]/g, "o")
      .replace(PUNCT, "")
      .replace(/n'/g, "n")
      // particles first: を = o, は = wa (both spellings appear in learners' romaji)
      .replace(/wo/g, "o").replace(/ha/g, "wa")
      .replace(/tch/g, "cch")
      .replace(/shi/g, "si").replace(/chi/g, "ti").replace(/tsu/g, "tu").replace(/fu/g, "hu").replace(/ji/g, "zi")
      .replace(/sh/g, "sy").replace(/ch/g, "ty").replace(/j/g, "zy")
      .replace(/nn/g, "n")
      // long vowels last, after the particle swaps can create new pairs:
      // ou = ō, ei = ē, and doubled letters (reshiito = reshīto, koohii = kōhī, obaasan = obāsan)
      .replace(/ou/g, "o").replace(/ei/g, "e")
      .replace(/([aiueo])\1+/g, "$1")
  );
}

const JP = /[぀-ヿ一-龯]/;
const kana = async (s: string) => (await toHiragana(s.normalize("NFKC"))).replace(PUNCT, "");

/** Same Japanese regardless of script: kanji, kana or (any common spelling of) romaji */
export async function same(user: string, expected: string): Promise<boolean> {
  if (JP.test(user)) {
    if (user.replace(PUNCT, "") === expected.replace(PUNCT, "")) return true;
    return (await kana(user)) === (await kana(expected));
  }
  return canonRomaji(user) === canonRomaji(await toRomajiPlain(expected));
}

export type CheckResult = {
  correct: boolean;
  /** The user answered with the other register (still counted as correct) */
  otherRegister: boolean;
  expected: string;
  other: string;
};

export async function checkAnswer(answer: DrillAnswer, register: Register, user: string): Promise<CheckResult> {
  const expected = answer[register];
  const other = answer[register === "polite" ? "casual" : "polite"];
  if (await same(user, expected)) return { correct: true, otherRegister: false, expected, other };
  if (other !== expected && (await same(user, other))) return { correct: true, otherRegister: true, expected, other };
  return { correct: false, otherRegister: false, expected, other };
}
