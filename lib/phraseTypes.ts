import type { RubySegment } from "./types";
import type { MatchResult } from "./match";

export type Rendered = { ruby: RubySegment[]; romaji: string };

/** Text that mixes English and Japanese: Japanese runs come with furigana and romaji */
export type MixedSegment = { text: string } | { ja: Rendered };

export type PatternSummary = {
  slug: string;
  level: number;
  title: string;
  /** The title with furigana and romaji ("~o kudasai") */
  titleRendered: Rendered;
  alias: string;
  meaning: string;
  attempts: number;
  correct: number;
};

/** One of a lesson's 3 new words (kotoba), shown before the pattern and used first in the drill */
export type Kotoba = { item: string; form: string; label: string; rendered: Rendered };

export type PatternDetail = PatternSummary & {
  kotoba: Kotoba[];
  form: string;
  note: string;
  noteRendered: MixedSegment[];
  politeTemplate: string;
  casualTemplate: string;
  /** Furigana and romaji for the fixed parts of both templates (をください → o kudasai) */
  formulaParts: Record<string, Rendered>;
  examples: { polite: string; casual: string; english: string; rendered: { polite: Rendered; casual: Rendered } }[];
};

export type DrillDTO = {
  item: string;
  cue: string;
  pieces: { label: string; form: string; rendered: Rendered }[];
};

export type CheckDTO = {
  correct: boolean;
  /** Spoken answer was close (≥70% kana match) but not exact: not counted, the learner can retry */
  almost?: boolean;
  match?: MatchResult;
  otherRegister: boolean;
  expected: string;
  other: string;
  rendered: { expected: Rendered; other: Rendered };
  attempts: number;
  correctCount: number;
};

/** A pattern counts as "learned" after this many correct drill answers */
export const LEARNED_AT = 5;

export const LEVEL_NAMES: Record<number, { name: string; hint: string }> = {
  0: { name: "Starter", hint: "Noun + phrase — no verbs needed" },
  1: { name: "ます (masu) stem", hint: "行きます (ikimasu) → 行き (iki) + …" },
  2: { name: "て (te) form", hint: "行って (itte) + …" },
  3: { name: "ない (nai) form", hint: "行かない (ikanai) + …" },
  4: { name: "た (ta) form", hint: "行った (itta) + …" },
  5: { name: "Dictionary form", hint: "行く (iku) + …" },
  6: { name: "Can-form", hint: "行ける (ikeru) + …" },
  7: { name: "Let's-form", hint: "行こう (ikou) + …" },
  8: { name: "If-form (ば, ba)", hint: "行けば (ikeba) + …" },
};

/** Human labels for template placeholders, used to show the formula (て-form + ください) */
export const SLOT_LABELS: Record<string, string> = {
  noun: "noun", dict: "dictionary form", masu: "ます (masu) stem", te: "て (te) form", nai: "ない (nai) form", naiStem: "ない form without ない (nai)",
  ta: "た (ta) form", ta2: "た (ta) form", pot: "can-form", potStem: "can-form without る (ru)", vol: "let's-form", ba: "ば (ba) form",
  cha: "て→ちゃ (te→cha)", chau: "て→ちゃった (te→chatta)",
};
