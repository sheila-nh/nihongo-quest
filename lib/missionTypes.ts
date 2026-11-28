/** Client-safe shapes for guided conversation missions */

import type { Rendered } from "./phraseTypes";

export type MissionStepDTO = {
  goal: string;
  hints: string[];
  /** Same order as `hints`, with furigana and romaji for learners who can't read kanji yet */
  hintsRendered: Rendered[];
  example: { ja: string; en: string };
  exampleRendered: Rendered;
};

export type MissionSummaryStep = {
  goal: string;
  /** The learner's accepted answer (or last try) */
  answer: string | null;
  /** Corrected version, if Sakura corrected it */
  corrected: string | null;
  correctedRendered: Rendered | null;
  /** Sakura gave the model answer and moved on */
  assisted: boolean;
  /** Answered early, so the step was skipped */
  skipped: boolean;
};

export type MissionDTO = {
  id: string;
  title: string;
  scene: string;
  sakuraRole: string;
  total: number;
  /** Index of the current step (= total when finished) */
  stepIndex: number;
  /** Steps done (answered or skipped), by index */
  done: boolean[];
  /** The current step's goal and hints (null when finished) */
  step: MissionStepDTO | null;
  /** The learner just missed this step: show the word chips straight away */
  retry: boolean;
  completed: boolean;
  /** Stars for this topic / pattern: scenarios completed at least once */
  stars: { done: number; total: number };
  /** Filled in when the mission is completed */
  summary: MissionSummaryStep[] | null;
};

/** Completed-scenario counts, keyed by topic id ("konbini") or "pattern:<slug>" */
export type MissionProgressDTO = Record<string, { done: number; total: number }>;
