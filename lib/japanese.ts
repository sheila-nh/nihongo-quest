import path from "node:path";
import Kuroshiro from "kuroshiro";
import KuromojiAnalyzer from "kuroshiro-analyzer-kuromoji";
import type { RubySegment } from "./types";

// One shared analyzer — loading the kuromoji dictionary takes ~1s, so do it once per server process
let ready: Promise<Kuroshiro> | null = null;
let analyzer: KuromojiAnalyzer | null = null;

function getKuroshiro(): Promise<Kuroshiro> {
  if (!ready) {
    ready = (async () => {
      const k = new Kuroshiro();
      analyzer = new KuromojiAnalyzer({ dictPath: path.join(process.cwd(), "node_modules/kuromoji/dict") });
      await k.init(analyzer);
      return k;
    })().catch((err) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}

const RUBY_RE = /<ruby>(.*?)<rp>\(<\/rp><rt>(.*?)<\/rt><rp>\)<\/rp><\/ruby>/g;

/**
 * Readings kuromoji gets wrong in learner-level Japanese.
 * `sub` is a stand-in with the right reading that keeps word boundaries intact for romaji conversion.
 * `when` gets the full text and the text right after the segment.
 */
const READING_FIXES: { text: string; from: string; to: string; sub: string; when?: (full: string, after: string) => boolean }[] = [
  { text: "日本", from: "にっぽん", to: "にほん", sub: "ニホン" },
  { text: "出口", from: "いでぐち", to: "でぐち", sub: "デグチ" },
  // 行った: いった (went) is far more common for learners than おこなった (carried out)
  { text: "行", from: "おこな", to: "い", sub: "言", when: (_, after) => after.startsWith("っ") },
  // 降りそう: rain/snow (ふる), not getting off (おりる)
  { text: "降", from: "お", to: "ふ", sub: "振", when: (full, after) => after.startsWith("りそう") && (/[雨雪]/.test(full) || full.startsWith("降りそう")) },
];

type Seg = RubySegment & { sub?: string };

async function analyze(text: string): Promise<Seg[]> {
  const k = await getKuroshiro();
  const html = await k.convert(text, { mode: "furigana", to: "hiragana" });
  const segments: Seg[] = [];
  let last = 0;
  for (const m of html.matchAll(RUBY_RE)) {
    if (m.index! > last) segments.push({ text: html.slice(last, m.index) });
    segments.push({ text: m[1], reading: m[2] });
    last = m.index! + m[0].length;
  }
  if (last < html.length) segments.push({ text: html.slice(last) });
  segments.forEach((seg, i) => {
    const after = segments.slice(i + 1).map((x) => x.text).join("");
    const fix = READING_FIXES.find((f) => f.text === seg.text && f.from === seg.reading && (!f.when || f.when(text, after)));
    if (fix) Object.assign(seg, { reading: fix.to, sub: fix.sub });
  });
  return segments;
}

/** Text with stand-ins for misread words, so kuroshiro's romaji/hiragana follow the fixes */
async function fixedText(text: string): Promise<string> {
  return (await analyze(text)).map((s) => s.sub ?? s.text).join("");
}

/** Split Japanese text into plain/kanji segments with hiragana readings (rendered as <ruby> in React, no innerHTML) */
export async function toRuby(text: string): Promise<RubySegment[]> {
  return (await analyze(text)).map(({ text, reading }) => (reading ? { text, reading } : { text }));
}

type Token = { surface_form: string; pos: string; pos_detail_1: string; basic_form?: string; reading?: string };

const PUNCT_ROMAJI: Record<string, string> = { "。": ".", "．": ".", "、": ",", "，": ",", "！": "!", "？": "?", "!": "!", "?": "?" };
const HONORIFICS = new Set(["さん", "くん", "ちゃん", "様", "さま", "先生"]);
const KANA_ONLY = /^[\u3040-\u30ffー]+$/;

/** Long vowels written out (rāmen → raamen) so they match readings like kinou */
const unMacron = (r: string) => r.replace(/ā/g, "aa").replace(/ī/g, "ii").replace(/ū/g, "uu").replace(/ē/g, "ee").replace(/ō/g, "oo");

/**
 * Romaji built word by word: verb endings stick to their verb (tabemashita, kaite),
 * particles stay separate and are spelled as pronounced (は→wa, へ→e, を→o).
 */
export async function toRomaji(text: string): Promise<string> {
  await getKuroshiro();
  const tokens = (await analyzer!.parse(await fixedText(text))) as Token[];
  // Each word = kana to convert (or a fixed romaji), with how it joins the previous word
  const words: { kana: string; fixed?: string; join: "space" | "none" | "dash" }[] = [];
  for (const [i, t] of tokens.entries()) {
    const prev: Token | undefined = tokens[i - 1];
    const sf = t.surface_form;
    if (t.pos === "記号" || PUNCT_ROMAJI[sf]) {
      const p = PUNCT_ROMAJI[sf] ?? sf.trim();
      if (p) words.push({ kana: "", fixed: p, join: "none" });
      continue;
    }
    if (t.pos === "助詞" && (sf === "は" || sf === "へ" || sf === "を")) {
      words.push({ kana: "", fixed: { は: "wa", へ: "e", を: "o" }[sf], join: "space" });
      continue;
    }
    const kana = t.reading && t.reading !== "*" ? t.reading : sf;
    const isCopula = t.pos === "助動詞" && (t.basic_form === "です" || t.basic_form === "だ");
    const attach =
      // 飲んだ / 休んだ: だ after a verb is the past ending, not the copula (nonda, not non da)
      (isCopula && sf === "だ" && prev?.pos === "動詞") ||
      // Suffixes and counters stick to their noun: 会社員 kaishain, 十時 juuji, 二回目 nikaime (honorifics get a dash below)
      (t.pos === "名詞" && t.pos_detail_1 === "接尾" && !HONORIFICS.has(sf) && !/^[\u30a0-\u30ffー]+$/.test(sf)) ||
      // Causative / passive / potential endings stick to their verb: 待たせ matase, 食べられる taberareru
      (t.pos === "動詞" && t.pos_detail_1 === "接尾") ||
      // The polite prefix belongs to its word: お弁当 obentou, ご飯 gohan
      prev?.pos === "接頭詞" ||
      // Digits of one number: 十二 juuni, 五十 gojuu
      (t.pos === "名詞" && t.pos_detail_1 === "数" && prev?.pos === "名詞" && prev.pos_detail_1 === "数") ||
      (!isCopula &&
        sf !== "と" && // 〜ないと / 〜と思う read better as separate words
        (t.pos === "助動詞" || (t.pos === "助詞" && (t.pos_detail_1 === "接続助詞" || t.pos_detail_1 === "並立助詞"))));
    const last = words[words.length - 1];
    if (attach && last && !last.fixed) last.kana += kana;
    else words.push({ kana, join: t.pos_detail_1 === "接尾" && HONORIFICS.has(sf) ? "dash" : "space" });
  }
  let out = "";
  for (const w of words) {
    let r = w.fixed ?? (KANA_ONLY.test(w.kana) ? unMacron(Kuroshiro.Util.kanaToRomaji(w.kana, "hepburn")) : w.kana);
    if (/^(コンニチハ|コンバンハ)$/.test(w.kana)) r = r.replace(/ha$/, "wa");
    out += !out || w.join === "none" ? r : w.join === "dash" ? "-" + r : " " + r;
  }
  return out.replace(/([.,!?])(?=[^\s.,!?])/g, "$1 ").trim();
}

/** Whole text → hiragana (kanji read by kuromoji, katakana converted). Used to compare answers. */
export async function toHiragana(text: string): Promise<string> {
  const k = await getKuroshiro();
  const hira = await k.convert(await fixedText(text), { mode: "normal", to: "hiragana" });
  // katakana → hiragana so answers in either script compare equal
  return hira.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

/** Unspaced romaji, for comparing romaji answers */
export async function toRomajiPlain(text: string): Promise<string> {
  const k = await getKuroshiro();
  return k.convert(await fixedText(text), { mode: "normal", to: "romaji", romajiSystem: "hepburn" });
}

export async function render(text: string) {
  const [ruby, romaji] = await Promise.all([toRuby(text), toRomaji(text)]);
  return { ruby, romaji };
}
