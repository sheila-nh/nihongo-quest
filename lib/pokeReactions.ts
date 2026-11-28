import type { Gesture } from "@/components/avatarMotion";

/** Where the learner clicked Sakura (decided by a raycast on the 3D model) */
export type PokeRegion = "headTop" | "face" | "hand" | "body";

/**
 * Click gimmick: Sakura reacts to where she is clicked with a gesture and a short, natural Japanese phrase
 * (spoken + shown with its English meaning) — a little everyday Japanese outside the lessons.
 * Every gesture has 5 lines; one is picked at random (never the same line twice in a row).
 */
type Mood = "happy" | "surprised" | "relaxed";
type Line = { ja: string; en: string };
type GestureLines = { gesture: Gesture; mood: Mood; lines: Line[] };
export type PokeReaction = Line & { gesture: Gesture; mood: Mood };

const PAT: GestureLines = {
  gesture: "pat",
  mood: "happy",
  lines: [
    { ja: "えへへ♪", en: "Hehe~" },
    { ja: "なでなで、うれしい！", en: "Head pats make me happy!" },
    { ja: "ありがとう♪", en: "Thank you~" },
    { ja: "もっとなでて〜", en: "Pat me more~" },
    { ja: "きもちいい〜", en: "That feels nice~" },
  ],
};

const STARTLE: GestureLines = {
  gesture: "startle",
  mood: "surprised",
  lines: [
    { ja: "もう！", en: "Hey!" },
    { ja: "びっくりした！", en: "You surprised me!" },
    { ja: "くすぐったい！", en: "That tickles!" },
    { ja: "ちょっと〜！", en: "Hey, come on~!" },
    { ja: "はずかしいよ…", en: "That's embarrassing…" },
  ],
};

const HIGH_FIVE: GestureLines = {
  gesture: "highFive",
  mood: "happy",
  lines: [
    { ja: "ハイタッチ！", en: "High five!" },
    { ja: "イェーイ！", en: "Yay!" },
    { ja: "やったね！", en: "We did it!" },
    { ja: "ナイス！", en: "Nice!" },
    { ja: "いっしょにがんばろう！", en: "Let's do our best together!" },
  ],
};

const WAVE: GestureLines = {
  gesture: "wave",
  mood: "happy",
  lines: [
    { ja: "やっほー！", en: "Yoo-hoo!" },
    { ja: "こんにちは！", en: "Hello!" },
    { ja: "げんき？", en: "How are you?" },
    { ja: "おーい！", en: "Hey there!" },
    { ja: "まってたよ！", en: "I was waiting for you!" },
  ],
};

const TWIRL: GestureLines = {
  gesture: "twirl",
  mood: "happy",
  lines: [
    { ja: "くるっ！", en: "Spin!" },
    { ja: "じゃーん！", en: "Ta-da!" },
    { ja: "かわいい？", en: "Am I cute?" },
    { ja: "みてみて！", en: "Look, look!" },
    { ja: "たのしい〜！", en: "This is fun~!" },
  ],
};

const CHEER: GestureLines = {
  gesture: "cheer",
  mood: "relaxed",
  lines: [
    { ja: "どうしたの？", en: "What's up?" },
    { ja: "なになに？", en: "What is it?" },
    { ja: "べんきょうしよう！", en: "Let's study!" },
    { ja: "がんばって！", en: "You can do it!" },
    { ja: "きょうもよろしくね！", en: "Let's have a good day together!" },
  ],
};

export const POKE_REACTIONS: Record<PokeRegion, GestureLines[]> = {
  headTop: [PAT],
  face: [STARTLE],
  hand: [HIGH_FIVE, WAVE],
  body: [TWIRL, CHEER],
};

/** While Sakura is busy (talking, listening, explaining, thinking) a click only gets a wink and one of these */
export const BUSY_REACTION: GestureLines = {
  gesture: "wink",
  mood: "relaxed",
  lines: [
    { ja: "あとでね", en: "Later! 😉" },
    { ja: "ちょっとまってね", en: "Wait a moment~" },
    { ja: "いま、いそがしいの", en: "I'm busy right now" },
    { ja: "またあとで！", en: "See you in a bit!" },
    { ja: "しーっ、いまはだめ", en: "Shh, not now" },
  ],
};

const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

/** A random line of a random gesture for the region (busy: the wink), never the same line twice in a row */
export function pickReaction(region: PokeRegion | "busy", last: PokeReaction | null): PokeReaction {
  const g = region === "busy" ? BUSY_REACTION : pick(POKE_REACTIONS[region]);
  const line = pick(g.lines.filter((l) => l.ja !== last?.ja));
  return { gesture: g.gesture, mood: g.mood, ...line };
}
