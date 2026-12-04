import path from "node:path";
import Kuroshiro from "kuroshiro";
import KuromojiAnalyzer from "kuroshiro-analyzer-kuromoji";
import type { RubySegment } from "./types";
import { COUNTERS, counterReading } from "./counters";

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
const READING_FIXES: { text: string; from: string; to: string; when?: (full: string, after: string) => boolean }[] = [
  { text: "日本", from: "にっぽん", to: "にほん" },
  { text: "出口", from: "いでぐち", to: "でぐち" },
  // 家 on its own read as the suffix か (一回家に帰って): いえ (words like 作家 come through as one segment)
  { text: "家", from: "か", to: "いえ", when: (_, after) => /^(に|へ|で|を|は|が|の|まで|から)/.test(after) },
  // 行った: いった (went) is far more common for learners than おこなった (carried out)
  { text: "行", from: "おこな", to: "い", when: (_, after) => after.startsWith("っ") },
  // 降りそう: rain/snow (ふる), not getting off (おりる)
  { text: "降", from: "お", to: "ふ", when: (full, after) => after.startsWith("りそう") && (/[雨雪]/.test(full) || full.startsWith("降りそう")) },
  // 辛く / 辛め / 辛さ: spicy (から), not painful (つら)
  { text: "辛", from: "つら", to: "から", when: (_, after) => /^(く|め|さ)/.test(after) },
  // 何ですか / 何という / 何の / 何曜日: なん
  { text: "何", from: "なに", to: "なん", when: (_, after) => /^(で|だ|です|という|曜|の)/.test(after) },
  // 来られる / 来る: こ / く, not the literary きたる
  { text: "来", from: "きた", to: "こ", when: (_, after) => after.startsWith("られ") },
  { text: "来", from: "きた", to: "く", when: (_, after) => after.startsWith("る") },
  // 一日中 / 一年中 / 世界中 / 一晩中: じゅう (all day long), not ちゅう (午前中 stays ちゅう); 今日中に (by the end of today)
  { text: "中", from: "ちゅう", to: "じゅう", when: (full, after) => (/(一日|一年|世界|一晩)中/.test(full) && !/^(に|で)/.test(after)) || /今日中/.test(full) },
  // 入ろう / 入ら…: はいる (enter, join), read alone as にゅう before the volitional ending
  { text: "入", from: "にゅう", to: "はい", when: (_, after) => /^(ろう|ら|り|る|れ|っ)/.test(after) },
  // みそ汁: みそしる
  { text: "汁", from: "じる", to: "しる", when: (full) => /みそ汁|味噌汁/.test(full) },
];

/** orig: kuromoji's reading before a READING_FIXES correction; counter: a merged number + counter (lib/counters.ts) */
type Seg = RubySegment & { orig?: string; counter?: boolean };

/**
 * The text with only the corrected words (READING_FIXES, counters) written in kana (日本 → にほん, 八名 → ハチメイ), for voice
 * engines that read kanji themselves (VOICEVOX): the voice then says what the furigana shows.
 */
export async function withFixedReadings(text: string): Promise<string> {
  const segs = await analyze(text);
  // In hiragana, except readings starting with は/へ/を (はちめい would be read as the particle "wa"): those go in
  // katakana. Not katakana throughout: VOICEVOX splits unknown katakana words wrongly (イッキョク → イッキ・ヨク).
  const kata = (h: string) => h.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
  const voiced = (r: string) => (/^[はへを]/.test(r) ? kata(r) : r);
  // Counters stay in kanji (VOICEVOX reads 一曲, 十冊, 一人 right, and hiragana would blur into the next word:
  // なんさつかりる → なんさっかりる), except the ones it misreads, sent in katakana: 名 (二名 にみょう, 八名 やな),
  // 分 (十分 じゅうぶん, 五分 ごぶ), 階 (何階 なんかい)
  return segs
    .map((s) => (s.orig && s.reading ? voiced(s.reading) : s.counter && s.reading && /[名分階]$/.test(s.text) ? kata(s.reading) : s.text))
    .join("");
}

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
  mergeCounters(segments);
  segments.forEach((seg, i) => {
    const after = segments.slice(i + 1).map((x) => x.text).join("");
    const fix = READING_FIXES.find((f) => f.text === seg.text && f.from === seg.reading && (!f.when || f.when(text, after)));
    if (fix) Object.assign(seg, { orig: seg.reading, reading: fix.to });
  });
  return segments;
}

const NUMERAL = /^(?:[〇零一二三四五六七八九十百千]+|何|[0-9０-９]+)$/;
const NUMBER_COUNTER = new RegExp(`^([〇零一二三四五六七八九十百千]+|何)(${COUNTERS.join("|")})$`);
const toKatakana = (h: string) => h.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

/**
 * Number + counter (一人, 八本, 二日, 三百円, 何時, 2人) → one segment with the right reading (lib/counters.ts).
 * kuromoji reads each kanji alone (いち・にん) or as a name (八名 やな).
 */
function mergeCounters(segs: Seg[]) {
  for (let i = 0; i < segs.length; i++) {
    const one = segs[i].reading ? segs[i].text.match(NUMBER_COUNTER) : null;
    if (one) {
      const reading = counterReading(one[1], one[2]);
      if (reading) Object.assign(segs[i], { reading, counter: true });
      continue;
    }
    // Digits that continue a bigger number (2,800円) are left alone
    if (/[0-9０-９,.，．]$/.test(segs[i - 1]?.text ?? "")) continue;
    let j = i;
    while (j < segs.length && NUMERAL.test(segs[j].text)) j++;
    if (j === i || j >= segs.length || !COUNTERS.includes(segs[j].text)) continue;
    const num = segs.slice(i, j).map((x) => x.text).join("");
    const reading = counterReading(num, segs[j].text);
    if (!reading) continue;
    segs.splice(i, j - i + 1, { text: num + segs[j].text, reading, counter: true });
  }
}

/**
 * kuromoji tokenizes the original text, so the words around a correction parse normally (一回家に → 家 = いえ). Then
 * the corrected readings are put in: a merged counter (一 / 回) becomes one noun (イッカイ → ikkai); a READING_FIXES
 * word gets its new reading, also when kuromoji's token includes the okurigana (行っ オコナッ → イッ, 辛く → カラク).
 */
function withFixedWords(segs: Seg[], tokens: Token[]): Token[] {
  const spans: { start: number; end: number; kana: string; orig?: string; counter?: boolean }[] = [];
  let pos = 0;
  for (const x of segs) {
    if ((x.counter || x.orig) && x.reading)
      spans.push({ start: pos, end: pos + x.text.length, kana: toKatakana(x.reading), orig: x.orig && toKatakana(x.orig), counter: x.counter });
    pos += x.text.length;
  }
  if (!spans.length) return tokens;
  const out: Token[] = [];
  let at = 0;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const span = spans.find((sp) => sp.start === at);
    if (span) {
      let end = at;
      let j = i;
      while (j < tokens.length && end < span.end) end += tokens[j++].surface_form.length;
      if (end === span.end) {
        // The span is one or more whole tokens: one noun with the corrected reading
        const surface = tokens.slice(i, j).map((x) => x.surface_form).join("");
        const keepPos = !span.counter && j === i + 1 && t.pos_detail_1 !== "接尾";
        out.push(keepPos ? { ...t, reading: span.kana } : { surface_form: surface, pos: "名詞", pos_detail_1: "一般", reading: span.kana });
        at = end;
        i = j - 1;
        continue;
      }
      // kuromoji's token also holds the okurigana: swap the corrected part of its reading
      if (span.orig && t.reading?.startsWith(span.orig)) {
        out.push({ ...t, reading: span.kana + t.reading.slice(span.orig.length) });
        at += t.surface_form.length;
        continue;
      }
    }
    out.push(t);
    at += t.surface_form.length;
  }
  return out;
}

/** Rejoin kana words kuromoji split into pieces (KANA_WORDS) as one noun */
function glueKanaWords(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const hit = KANA_WORDS.find(({ word }) => {
      let joined = "";
      for (let j = i; j < tokens.length && joined.length < word.length; j++) joined += tokens[j].surface_form;
      return joined === word && tokens[i].surface_form !== word;
    });
    if (!hit) {
      out.push(tokens[i]);
      continue;
    }
    let len = 0;
    while (len < hit.word.length) len += tokens[i++].surface_form.length;
    i--;
    out.push({ surface_form: hit.word, pos: hit.pos, pos_detail_1: hit.pos === "動詞" ? "非自立" : "一般", reading: hit.word });
  }
  return out;
}

/** Split Japanese text into plain/kanji segments with hiragana readings (rendered as <ruby> in React, no innerHTML) */
export async function toRuby(text: string): Promise<RubySegment[]> {
  return (await analyze(text)).map(({ text, reading }) => (reading ? { text, reading } : { text }));
}

/**
 * Text for voice engines that get all-kana input (ElevenLabs): kanji replaced by our readings (the same ones the
 * furigana shows), and the particles は / へ written as they are pronounced (わ / え), because in a kana-only sentence
 * the engine can't tell the particle from は in はい or はな and says "ha". を already sounds right.
 */
export async function toSpeakableKana(text: string): Promise<string> {
  await getKuroshiro();
  const segs = await analyze(text);
  const original = segs.map((s) => s.text).join("");
  // Same-length stand-in so "noun + はいりません" parses as は要りません (particle は), as in toRomaji
  const parseText = original.replace(/(?<=[^\s、。！？!?])はいり(ません|ます)/g, "は要り$1").replace(/(?<=[^\s、。！？!?])はいらない/g, "は要らない");
  const tokens = (await analyzer!.parse(parseText)) as Token[];
  const particleAt = new Map<number, string>();
  let pos = 0;
  for (const t of tokens) {
    if (t.pos === "助詞" && (t.surface_form === "は" || t.surface_form === "へ")) particleAt.set(pos, t.surface_form === "は" ? "わ" : "え");
    pos += t.surface_form.length;
  }
  let out = "";
  let at = 0;
  for (const s of segs) {
    if (s.reading) out += s.reading;
    else for (let i = 0; i < s.text.length; i++) out += particleAt.get(at + i) ?? s.text[i];
    at += s.text.length;
  }
  return out;
}

type Token = { surface_form: string; pos: string; pos_detail_1: string; basic_form?: string; reading?: string };

const PUNCT_ROMAJI: Record<string, string> = { "。": ".", "．": ".", "、": ",", "，": ",", "！": "!", "？": "?", "!": "!", "?": "?" };
const HONORIFICS = new Set(["さん", "くん", "ちゃん", "様", "さま", "先生"]);
/** Words kuromoji tags as suffixes although they stand alone here (飲み物買いに, お腹いっぱい) */
const NOT_SUFFIX = new Set(["買い", "いっぱい"]);
/** Kana words kuromoji doesn't know and splits up (ひらがな → ひ・ら・が・な, いただけ → い・た・だけ) */
const KANA_WORDS: { word: string; pos: string }[] = [
  { word: "ひらがな", pos: "名詞" },
  { word: "いただけ", pos: "動詞" },
];
const KANA_ONLY = /^[\u3040-\u30ffー]+$/;

/** Long vowels written out (rāmen → raamen) so they match readings like kinou */
const unMacron = (r: string) => r.replace(/ā/g, "aa").replace(/ī/g, "ii").replace(/ū/g, "uu").replace(/ē/g, "ee").replace(/ō/g, "oo");

/**
 * Romaji built word by word: verb endings stick to their verb (tabemashita, kaite),
 * particles stay separate and are spelled as pronounced (は→wa, へ→e, を→o).
 */
/**
 * True when the text opens with the particle は / へ / を (a formula fragment such as "はありますか"), not with a
 * word that merely starts with that kana (はい, はし). Voice engines blur a sentence-initial particle.
 */
export async function startsWithParticle(text: string): Promise<boolean> {
  await getKuroshiro();
  const tokens = (await analyzer!.parse(text.replace(/^[\s〜~～]+/, ""))) as Token[];
  const first = tokens.find((t) => t.pos !== "記号");
  return !!first && first.pos === "助詞" && ["は", "へ", "を"].includes(first.surface_form);
}

export async function toRomaji(text: string): Promise<string> {
  await getKuroshiro();
  const segs = await analyze(text);
  // "noun + はいりません" is parsed as 入りません (hairimasen); は要りません has the same length, so counter spans still line up
  const parseText = segs
    .map((x) => x.text)
    .join("")
    .replace(/(?<=[^\s、。！？!?])はいり(ません|ます)/g, "は要り$1")
    .replace(/(?<=[^\s、。！？!?])はいらない/g, "は要らない");
  const tokens = glueKanaWords(withFixedWords(segs, (await analyzer!.parse(parseText)) as Token[]));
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
      (t.pos === "名詞" && t.pos_detail_1 === "接尾" && !HONORIFICS.has(sf) && !NOT_SUFFIX.has(sf) && !/^[\u30a0-\u30ffー]+$/.test(sf)) ||
      // Causative / passive / potential endings stick to their verb: 待たせ matase, 食べられる taberareru
      (t.pos === "動詞" && t.pos_detail_1 === "接尾") ||
      // Casual contractions stick to their verb: 思ってる omotteru, 住んでる sunderu, 忘れちゃった wasurechatta
      (t.pos === "動詞" && t.pos_detail_1 === "非自立" && /^(てる|でる|てた|でた|て|で|ちゃ|じゃ)/.test(sf) && prev?.pos === "動詞") ||
      // The polite prefix belongs to its word: お弁当 obentou, ご飯 gohan
      prev?.pos === "接頭詞" ||
      // Digits of one number: 十二 juuni, 五十 gojuu
      (t.pos === "名詞" && t.pos_detail_1 === "数" && prev?.pos === "名詞" && prev.pos_detail_1 === "数") ||
      (!isCopula &&
        sf !== "と" && // 〜ないと / 〜と思う read better as separate words
        !["けど", "けれど", "けれども", "が", "のに", "し"].includes(sf) && // 〜と思ったけど, 〜んですが: separate words
        (t.pos === "助動詞" || (t.pos === "助詞" && (t.pos_detail_1 === "接続助詞" || t.pos_detail_1 === "並立助詞"))));
    const last = words[words.length - 1];
    if (attach && last && !last.fixed) last.kana += kana;
    else words.push({ kana, join: t.pos_detail_1 === "接尾" && HONORIFICS.has(sf) ? "dash" : "space" });
  }
  let out = "";
  for (const w of words) {
    // Kana inside a mixed word is converted too (800エン → 800en)
    const toR = (k: string) => unMacron(Kuroshiro.Util.kanaToRomaji(k, "hepburn"));
    let r = w.fixed ?? (KANA_ONLY.test(w.kana) ? toR(w.kana) : w.kana.replace(/[\u3040-\u30ffー]+/g, toR));
    if (/^(コンニチハ|コンバンハ)$/.test(w.kana)) r = r.replace(/ha$/, "wa");
    out += !out || w.join === "none" ? r : w.join === "dash" ? "-" + r : " " + r;
  }
  return out
    .replace(/([.,!?])(?=[^\s.,!?])/g, "$1 ")
    .replace(/(\d)\s*,\s*(?=\d{3}(?!\d))/g, "$1,") // 2,800 stays one number
    .trim();
}

/** Whole text → hiragana (kanji read by kuromoji, katakana converted). Used to compare answers. */
export async function toHiragana(text: string): Promise<string> {
  // The furigana readings (incl. counters and READING_FIXES), so answers are checked against what the screen shows
  const hira = (await analyze(text)).map((x) => x.reading ?? x.text).join("");
  // katakana → hiragana so answers in either script compare equal
  return hira.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

/** Unspaced romaji, for comparing romaji answers */
export async function toRomajiPlain(text: string): Promise<string> {
  // From the same readings as the furigana, so corrections (一人 hitori, 行った itta) count here too
  return (await toHiragana(text)).replace(/[\u3040-\u309fー]+/g, (k) => Kuroshiro.Util.kanaToRomaji(k, "hepburn"));
}

export async function render(text: string) {
  const [ruby, romaji] = await Promise.all([toRuby(text), toRomaji(text)]);
  return { ruby, romaji };
}
