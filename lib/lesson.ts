import type { PatternDetail } from "./phraseTypes";

/**
 * Sakura's spoken walkthrough of a Yasashii Phrase pattern, built from the pattern's own data
 * (alias, meaning, template, note, examples) so it works for any seeded or admin-edited pattern.
 * Each step reveals one section on the page while its lines are spoken.
 */
export type LessonLine = { lang: "ja" | "en"; text: string };
export type LessonSection = "intro" | "formula" | "note" | `ex${number}` | "drill";
export type LessonStep = { section: LessonSection; lines: LessonLine[]; /** shown in the speech bubble */ caption: string };

const JP = /[　-ヿ㐀-鿿！-｠〜]/;

/** Spoken names for template slots (English, no kana, so the English voice reads them well) */
const SLOT_SPOKEN: Record<string, string> = {
  noun: "a noun",
  dict: "the dictionary form of a verb",
  masu: "the masu-stem of a verb",
  te: "the te-form of a verb",
  nai: "the nai-form of a verb",
  naiStem: "the nai-form without nai",
  ta: "the ta-form of a verb",
  ta2: "the ta-form of another verb",
  pot: "the can-form of a verb",
  potStem: "the can-form without ru",
  vol: "the let's-form of a verb",
  ba: "the ba-form of a verb",
  cha: "the te-form, with te changed to cha",
  chau: "the te-form, with te changed to chatta",
};

/** English with "~" placeholders → speakable English */
function speakableEnglish(s: string) {
  return s
    // A closing parenthesis note becomes its own sentence, so the voice pauses: "please. Asking for something."
    .replace(/([?!])?\s*\(([^()]+)\)\s*$/, (_, mark: string | undefined, note: string) => `${mark ?? "."} ${note.charAt(0).toUpperCase()}${note.slice(1)}.`)
    .replace(/[()]/g, ", ")
    .replace(/\s+\/\s+/g, ", or ")
    .replace(/~ing\b/g, "doing something")
    .replace(/~/g, "…")
    .replace(/\s*=\s*/g, ", meaning ")
    .replace(/\s*→\s*/g, " becomes ")
    .replace(/\s*\+\s*/g, " plus ")
    .replace(/\s*—\s*/g, ", ")
    .replace(/\s+/g, " ")
    .replace(/\s*,(\s*,)+/g, ",")
    .replace(/\s+([,.?!])/g, "$1")
    .replace(/,+([.?!])/g, "$1")
    .replace(/…\./g, "…")
    .replace(/^[,\s]+|[,\s]+$/g, "")
    .trim();
}

/** End a spoken sentence with exactly one mark */
const sentence = (s: string) => (/[.?!…]$/.test(s) ? s : `${s}.`);

/** Japanese for the voice: drop 〜 markers and reading hints like 方（かた）→ かた, (ら) → ら */
function speakableJapanese(s: string) {
  return s
    .replace(/.（([ぁ-ゖ]+)）/g, "$1")
    .replace(/[()（）]/g, "")
    .replace(/^〜/, "")
    .replace(/〜/g, "、")
    .replace(/\s*[\/／]\s*/g, "、")
    .replace(/[=＝→+]/g, "、")
    .replace(/、+/g, "、")
    .replace(/^[、\s]+|[、\s]+$/g, "")
    .trim();
}

/** Split mixed text ("With friends: thing + お願い.") into English and Japanese runs */
export function splitLang(input: string): LessonLine[] {
  // "て-form" etc. are English words: spell the kana in romaji so they stay in the English run
  const KANA_FORMS: Record<string, string> = { て: "te", た: "ta", ない: "nai", ます: "masu", ば: "ba" };
  const text = input.replace(/(ない|ます|て|た|ば)-(form|stem)/g, (_, k: string, w: string) => `${KANA_FORMS[k]}-${w}`);
  const out: LessonLine[] = [];
  let cur = "";
  let curJa: boolean | null = null;
  for (const ch of text) {
    const neutral = /[\s.,!?:;'"()（）\-—+=→/0-9]/.test(ch) && !JP.test(ch);
    const ja = JP.test(ch);
    if (curJa === null || neutral || ja === curJa) {
      cur += ch;
      if (!neutral && curJa === null) curJa = ja;
      continue;
    }
    out.push({ lang: curJa ? "ja" : "en", text: cur });
    cur = ch;
    curJa = ja;
  }
  if (cur) out.push({ lang: curJa ? "ja" : "en", text: cur });
  return out
    .map((l) => ({ lang: l.lang, text: l.lang === "ja" ? speakableJapanese(l.text) : speakableEnglish(l.text) }))
    .filter((l) => /[\p{L}\p{N}]/u.test(l.text));
}

export function buildLesson(p: PatternDetail, register: "polite" | "casual", speakMode = true): LessonStep[] {
  const steps: LessonStep[] = [];
  const name = speakableEnglish(p.alias || p.meaning);

  steps.push({
    section: "intro",
    caption: `Today's pattern: ${p.title} — ${p.meaning}`,
    lines: [
      { lang: "en", text: sentence(`Let's learn a new pattern: ${name}`) },
      { lang: "ja", text: speakableJapanese(p.title) },
      { lang: "en", text: sentence(`It means: ${speakableEnglish(p.meaning)}`) },
    ],
  });

  // Formula: "Take the te-form of a verb, and add ください."
  const template = register === "polite" ? p.politeTemplate : p.casualTemplate;
  const parts = template.split(/(\{\w+\})/).filter(Boolean);
  const formula: LessonLine[] = [{ lang: "en", text: `Here's the ${register} formula.` }];
  let firstSlot = true;
  for (const part of parts) {
    const slot = part.match(/^\{(\w+)\}$/)?.[1];
    if (slot) {
      formula.push({ lang: "en", text: `${firstSlot ? "Take" : "then"} ${SLOT_SPOKEN[slot] ?? slot},` });
      firstSlot = false;
    } else {
      const ja = speakableJapanese(part.replace(/^[、。]+|[、。]+$/g, ""));
      if (ja) formula.push({ lang: "en", text: "and add" }, { lang: "ja", text: ja });
    }
  }
  steps.push({ section: "formula", caption: `${register === "polite" ? "Polite" : "Casual"} formula — follow the pieces`, lines: formula });

  // Note: the general tip, then the other register with the first example in it (the formula above was this one)
  const other = register === "polite" ? "casual" : "polite";
  const ex0 = p.examples[0];
  const contrast: LessonLine[] = ex0
    ? [
        { lang: "en", text: register === "polite" ? "With friends, you'd say it casually:" : "To be polite, for example in shops or at work:" },
        { lang: "ja", text: speakableJapanese(ex0[other]) },
      ]
    : [];
  const noteCaption = `💡 ${p.note ? `${p.note} ` : ""}${register === "polite" ? "With friends (casual)" : "Polite"}: ${ex0 ? ex0[other] : ""}`.trim();
  if (p.note || contrast.length) steps.push({ section: "note", caption: noteCaption, lines: [...(p.note ? splitLang(p.note) : []), ...contrast] });

  p.examples.forEach((ex, i) => {
    const ja = register === "polite" ? ex.polite : ex.casual;
    steps.push({
      section: `ex${i}`,
      caption: `${ja} — ${ex.english}`,
      lines: [
        ...(i === 0 ? [{ lang: "en" as const, text: "For example:" }] : [{ lang: "en" as const, text: "And another one:" }]),
        { lang: "ja", text: ja },
        { lang: "en", text: speakableEnglish(ex.english) },
      ],
    });
  });

  steps.push({
    section: "drill",
    caption: speakMode ? "Your turn! Tap 🎤 and say the phrase" : "Your turn! Make the phrase in the box ✍️",
    lines: [
      {
        lang: "en",
        text: speakMode
          ? "Now it's your turn! Tap the microphone and say the phrase out loud. You can also repeat my examples to check your pronunciation."
          : "Now it's your turn! Try making the phrase yourself.",
      },
    ],
  });
  return steps;
}
