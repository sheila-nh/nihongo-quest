/** Client-safe shapes for the admin content pages (Yasashii Phrase patterns) */

export const PATTERN_FORMS = ["noun", "masu", "te", "nai", "ta", "dict", "pot", "vol", "ba"] as const;
export type PatternForm = (typeof PATTERN_FORMS)[number];

/** The verb form each level is built on (level 0 = nouns) */
export const LEVEL_FORM: Record<number, PatternForm> = { 0: "noun", 1: "masu", 2: "te", 3: "nai", 4: "ta", 5: "dict", 6: "pot", 7: "vol", 8: "ba" };

export const FORM_LABELS: Record<PatternForm, string> = {
  noun: "Noun",
  masu: "ます-stem",
  te: "て-form",
  nai: "ない-form",
  ta: "た-form",
  dict: "Dictionary form",
  pot: "Can-form",
  vol: "Let's-form",
  ba: "ば-form",
};

/** Placeholders a template may use (filled from data/verbs.ts) */
export const PLACEHOLDERS = ["noun", "dict", "masu", "te", "nai", "naiStem", "ta", "ta2", "pot", "potStem", "vol", "ba", "cha", "chau"] as const;

export type ExampleDraft = { polite: string; casual: string; english: string };

/** Everything an admin edits for one pattern */
export type PatternDraft = {
  slug: string;
  level: number;
  form: PatternForm;
  title: string;
  alias: string;
  meaning: string;
  cue: string;
  note: string;
  politeTemplate: string;
  casualTemplate: string;
  drillItems: string[];
  examples: ExampleDraft[];
};

export type AdminPatternRow = {
  slug: string;
  order: number;
  level: number;
  form: string;
  title: string;
  alias: string;
  meaning: string;
  published: boolean;
  editedAt: string | null;
  examples: number;
  drillItems: number;
  /** Learners with at least one drill answer on this pattern */
  learners: number;
};

export type DrillPreview = { item: string; cue: string; pieces: { label: string; form: string }[]; polite: string; casual: string };
export type PreviewDTO = { errors: string[]; warnings: string[]; drills: DrillPreview[] };

export type VocabVerb = { dict: string; en: string; forms: Record<string, string> };
export type VocabNoun = { ja: string; en: string };

export type AdminPatternDetail = {
  draft: PatternDraft;
  published: boolean;
  editedAt: string | null;
  learners: number;
};

export type VocabDTO = { verbs: VocabVerb[]; nouns: VocabNoun[] };

export const emptyDraft = (): PatternDraft => ({
  slug: "",
  level: 1,
  form: "masu",
  title: "",
  alias: "",
  meaning: "",
  cue: "",
  note: "",
  politeTemplate: "",
  casualTemplate: "",
  drillItems: [],
  examples: [{ polite: "", casual: "", english: "" }],
});
