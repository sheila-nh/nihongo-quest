/**
 * Readings of number + counter combinations. kuromoji reads each kanji on its own (一人 → いち・にん, 八本 → はち・ほん,
 * 二日 → に・にち), so furigana, romaji and answer checking were wrong for the most common learner words.
 * VOICEVOX already pronounces these correctly; this fixes everything we render ourselves.
 */

const DIGIT: Record<string, number> = { 〇: 0, 零: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const UNIT: Record<string, number> = { 十: 10, 百: 100, 千: 1000 };

/** Kanji (一〜九, 十, 百, 千) or ASCII/full-width digits → value; 何 → "nan"; anything else → null */
export function parseNumber(s: string): number | "nan" | null {
  if (s === "何") return "nan";
  const ascii = s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  if (/^\d+$/.test(ascii)) return Number(ascii);
  if (!/^[〇零一二三四五六七八九十百千]+$/.test(s)) return null;
  let total = 0;
  let current = 0;
  for (const ch of s) {
    if (ch in DIGIT) current = current * 10 + DIGIT[ch];
    else {
      total += (current || 1) * UNIT[ch];
      current = 0;
    }
  }
  return total + current;
}

const ONES = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];

/** Plain reading of 1–9999 (four = よん, seven = なな, nine = きゅう; さんびゃく, はっぴゃく, さんぜん, はっせん…) */
export function numberKana(n: number): string {
  if (n === 0) return "ぜろ";
  if (n >= 10000) return String(n);
  const th = Math.floor(n / 1000);
  const hu = Math.floor((n % 1000) / 100);
  const te = Math.floor((n % 100) / 10);
  const on = n % 10;
  let out = "";
  if (th) out += th === 1 ? "せん" : th === 3 ? "さんぜん" : th === 8 ? "はっせん" : ONES[th] + "せん";
  if (hu) out += hu === 1 ? "ひゃく" : hu === 3 ? "さんびゃく" : hu === 6 ? "ろっぴゃく" : hu === 8 ? "はっぴゃく" : ONES[hu] + "ひゃく";
  if (te) out += te === 1 ? "じゅう" : ONES[te] + "じゅう";
  if (on) out += ONES[on];
  return out;
}

/**
 * How a counter reads after a number.
 *   exact: whole-number forms (一人 ひとり, 二日 ふつか, 二十歳 はたち, 何時 なんじ)
 *   ones: forms of the last digit that also hold in bigger numbers (十四人 じゅうよにん, 十九時 じゅうくじ)
 *   kind p (h-counters): 1 いっぽ, 3 さんぼ (or さんぷ), 6 ろっぽ, 8 はっぽ, final 十 じゅっぽ, 何 なんぼ
 *   kind k / s: small っ for 1, 8 and a final 十 (k also for 6)
 */
type Rule = { base: string; kind?: "p" | "k" | "s"; pForm?: string; bForm?: string; exact?: Record<string, string>; ones?: Record<number, string> };

const RULES: Record<string, Rule> = {
  人: { base: "にん", exact: { 1: "ひとり", 2: "ふたり", nan: "なんにん" }, ones: { 4: "よにん" } },
  名: { base: "めい", exact: { nan: "なんめい" } },
  日: { base: "にち", exact: { 2: "ふつか", 3: "みっか", 4: "よっか", 5: "いつか", 6: "むいか", 7: "なのか", 8: "ようか", 9: "ここのか", 10: "とおか", 14: "じゅうよっか", 20: "はつか", 24: "にじゅうよっか", nan: "なんにち" } },
  時: { base: "じ", exact: { nan: "なんじ" }, ones: { 4: "よじ", 7: "しちじ", 9: "くじ" } },
  月: { base: "がつ", exact: { 4: "しがつ", 7: "しちがつ", 9: "くがつ", nan: "なんがつ" } },
  年: { base: "ねん", exact: { nan: "なんねん" }, ones: { 4: "よねん" } },
  円: { base: "えん", exact: { nan: "なんえん" }, ones: { 4: "よえん" } },
  分: { base: "ふん", kind: "p", pForm: "ぷん", bForm: "ぷん", ones: { 4: "よんぷん" } },
  本: { base: "ほん", kind: "p", pForm: "ぽん", bForm: "ぼん" },
  杯: { base: "はい", kind: "p", pForm: "ぱい", bForm: "ばい" },
  匹: { base: "ひき", kind: "p", pForm: "ぴき", bForm: "びき" },
  泊: { base: "はく", kind: "p", pForm: "ぱく", bForm: "ぱく" },
  個: { base: "こ", kind: "k" },
  曲: { base: "きょく", kind: "k" },
  回: { base: "かい", kind: "k" },
  階: { base: "かい", kind: "k", exact: { nan: "なんがい" }, ones: { 3: "さんがい" } },
  歳: { base: "さい", kind: "s", exact: { 20: "はたち" } },
  才: { base: "さい", kind: "s", exact: { 20: "はたち" } },
  冊: { base: "さつ", kind: "s" },
  足: { base: "そく", kind: "s", exact: { nan: "なんぞく" }, ones: { 3: "さんぞく" } },
  週: { base: "しゅう", kind: "s" },
  // Durations
  週間: { base: "しゅうかん", kind: "s" },
  日間: { base: "にちかん", exact: { 2: "ふつかかん", 3: "みっかかん", 4: "よっかかん", 5: "いつかかん", 6: "むいかかん", 7: "なのかかん", 8: "ようかかん", 9: "ここのかかん", 10: "とおかかん", 14: "じゅうよっかかん", 20: "はつかかん", nan: "なんにちかん" } },
  時間: { base: "じかん", exact: { nan: "なんじかん" }, ones: { 4: "よじかん", 7: "ななじかん", 9: "くじかん" } },
  分間: { base: "ふんかん", kind: "p", pForm: "ぷんかん", bForm: "ぷんかん", ones: { 4: "よんぷんかん" } },
  年間: { base: "ねんかん", exact: { nan: "なんねんかん" }, ones: { 4: "よねんかん" } },
  枚: { base: "まい" },
  台: { base: "だい" },
  番: { base: "ばん" },
  膳: { base: "ぜん" },
  度: { base: "ど" },
};

export const COUNTERS = Object.keys(RULES);

/** Full reading of number + counter (e.g. ("八", "本") → はっぽん), or null when this isn't a counter we know */
export function counterReading(numText: string, counter: string): string | null {
  const rule = RULES[counter];
  const n = parseNumber(numText);
  if (!rule || n === null || (typeof n === "number" && (n <= 0 || n >= 10000))) return null;
  const exact = rule.exact?.[String(n)];
  if (exact) return exact;
  if (n === "nan") return "なん" + (rule.kind === "p" ? rule.bForm : rule.base);

  const ones = n % 10;
  const tens = Math.floor((n % 100) / 10);
  if (ones) {
    const head = n - ones ? numberKana(n - ones) : "";
    if (rule.ones?.[ones]) return head + rule.ones[ones];
    if (rule.kind === "p" && [1, 6, 8].includes(ones)) return head + { 1: "いっ", 6: "ろっ", 8: "はっ" }[ones] + rule.pForm;
    if (rule.kind === "p" && ones === 3) return head + "さん" + rule.bForm;
    if ((rule.kind === "k" && [1, 6, 8].includes(ones)) || (rule.kind === "s" && [1, 8].includes(ones)))
      return head + { 1: "いっ", 6: "ろっ", 8: "はっ" }[ones] + rule.base;
    return numberKana(n) + rule.base;
  }
  // Ends in 十 (10, 20, 110…): じゅっぽん, にじゅっさい
  if (tens && rule.kind) return numberKana(n).slice(0, -3) + "じゅっ" + (rule.kind === "p" ? rule.pForm : rule.base);
  return numberKana(n) + rule.base;
}
