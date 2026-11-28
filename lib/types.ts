import type { MixedSegment, Rendered } from "./phraseTypes";

export type Level = "N5" | "N4" | "N3";

export type Expression = "neutral" | "happy" | "relaxed" | "surprised" | "sad";

export type ScenarioId =
  | "free"
  | "self-intro"
  | "restaurant"
  | "konbini"
  | "directions"
  | "weekend"
  | "grammar";

export type Vocab = { word: string; reading: string; meaning: string };

export type Correction = { original: string; corrected: string; explanation: string };

/** One piece of Japanese text; `reading` is set when the piece is kanji that gets furigana */
export type RubySegment = { text: string; reading?: string };

/** What the LLM returns */
export type TutorReplyRaw = {
  expression: Expression;
  japanese: string;
  english: string;
  tip: string;
  correction: Correction;
  vocab: Vocab[];
};

/** Furigana and romaji for the feedback around Sakura's line (absent on replies saved before this was added) */
export type ReplyExtras = {
  correctedRendered?: Rendered;
  explanationRendered?: MixedSegment[];
  tipRendered?: MixedSegment[];
  /** Same order as `vocab` */
  vocabRomaji?: string[];
};

/** What the API sends to the browser (LLM output + server-side furigana/romaji) */
export type TutorReply = TutorReplyRaw &
  ReplyExtras & {
    ruby: RubySegment[];
    romaji: string;
  };

export type ChatMessage =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "tutor"; reply: TutorReply };

/** Compact history format sent to /api/chat */
export type HistoryItem = { role: "user" | "assistant"; content: string };
