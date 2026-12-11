import { patternMissionsFor } from "@/data/patternMissions";

/**
 * The five-day study protocol (docx 20.6): four matched pattern sets, one per day on days 1–4, condition order ABBA
 * (groups 1, 3) or BAAB (groups 2, 4) with the set order rotated; day 5 is the delayed test.
 */
export const STUDY_SETS: Record<number, [string, string]> = {
  1: ["te-kudasai", "naide-kudasai"],
  2: ["te-mo-ii", "nakute-mo-ii"],
  3: ["te-miru", "nai-hou-ga-ii"],
  4: ["te-kara", "nai-to-ikenai"],
};

/**
 * Plan 2 (from 11 Dec 2026): the て/ない patterns were too hard for complete beginners, so each day teaches ONE starter
 * pattern (noun + a fixed phrase). Same schedule (groups, ABBA/BAAB, set rotation); a session keeps the plan it was
 * started with (StudySession.protocol), and new sessions use the participant's plan (StudyParticipant.protocol).
 */
export const STUDY_SETS_V2: Record<number, [string]> = {
  1: ["wo-kudasai"],
  2: ["wa-arimasu-ka"],
  3: ["wa-doko"],
  4: ["de-onegai"],
};

/**
 * The patterns of a set in a plan: 1 = the two て/ない patterns, 2 = one starter pattern, 3 = a plan-1 day cut to its
 * first pattern only (one lesson a day; used for a day 1 that was already past its first lesson when plan 2 came in)
 */
export const patternsOf = (protocol: number, set: number): string[] =>
  protocol === 2 ? (STUDY_SETS_V2[set] ?? []) : protocol === 3 ? (STUDY_SETS[set] ?? []).slice(0, 1) : (STUDY_SETS[set] ?? []);

export type Condition = "A" | "B";

/** group → days 1–4 as [condition, set] */
const SCHEDULE: Record<number, [Condition, number][]> = {
  1: [["A", 1], ["B", 2], ["B", 3], ["A", 4]],
  2: [["B", 1], ["A", 2], ["A", 3], ["B", 4]],
  3: [["A", 3], ["B", 4], ["B", 1], ["A", 2]],
  4: [["B", 3], ["A", 4], ["A", 1], ["B", 2]],
};

export const STUDY_DAYS = 5;

export function dayPlan(group: number, day: number): { condition: Condition | null; set: number | null } {
  if (day === STUDY_DAYS) return { condition: null, set: null };
  const [condition, set] = SCHEDULE[group][day - 1];
  return { condition, set };
}

/** Days 3 and 4 are the last day of one condition each (ABBA: B on 3, A on 4; BAAB: A on 3, B on 4): the API-R comes after them */
export const isLastDayOfCondition = (day: number) => day === 3 || day === 4;

/** The fixed conversation scenario per pattern (the same for everyone): the pattern's first scenario */
export function fixedMissionId(slug: string): string | null {
  return patternMissionsFor(slug)[0]?.id ?? null;
}

export const STUDY_PATTERN_SLUGS = new Set([...Object.values(STUDY_SETS).flat(), ...Object.values(STUDY_SETS_V2).flat()]);

/** Task keys: "background" (day 1), "pretest", "learn:<slug>", "posttest", "apir" (days 1–4); "delayed", "survey", "interview" (day 5) */
export type TaskKind = "background" | "tutorial" | "test" | "learn" | "check" | "apir" | "survey" | "interview";
export type TaskDef = { key: string; kind: TaskKind; slug?: string };

export function tasksFor(group: number, day: number, protocol = 1): TaskDef[] {
  if (day === STUDY_DAYS) {
    return [
      { key: "delayed", kind: "test" },
      { key: "survey", kind: "survey" },
      { key: "interview", kind: "interview" },
    ];
  }
  const { set } = dayPlan(group, day);
  return [
    ...(day === 1 ? [{ key: "background", kind: "background" as const }, { key: "tutorial", kind: "tutorial" as const }] : []),
    { key: "pretest", kind: "test" },
    ...patternsOf(protocol, set!).map((slug) => ({ key: `learn:${slug}`, kind: "learn" as const, slug })),
    { key: "posttest", kind: "test" },
    { key: "check", kind: "check" },
    ...(isLastDayOfCondition(day) ? [{ key: "apir", kind: "apir" as const }] : []),
  ];
}

/** Task kinds the participant completes in the app; the interview is arranged by the researcher (shown as information) */
export const IMPLEMENTED_KINDS = new Set<TaskKind>(["background", "tutorial", "test", "learn", "check", "apir", "survey"]);

export type TestPhase = "pre" | "post" | "delayed";
export const TEST_PHASE: Record<string, TestPhase> = { pretest: "pre", posttest: "post", delayed: "delayed" };

/** Sets a test task covers: the day's set (pre/post) or all four (delayed) */
export function testSets(group: number, day: number, key: string): number[] {
  if (key === "delayed") return [1, 2, 3, 4];
  const { set } = dayPlan(group, day);
  return set ? [set] : [];
}

/** The condition a set was learned in (for the delayed test) */
export function conditionOfSet(group: number, set: number): Condition | null {
  for (let day = 1; day < STUDY_DAYS; day++) {
    const p = dayPlan(group, day);
    if (p.set === set) return p.condition;
  }
  return null;
}

/** Drill answers needed in a session for a "learn" task (one round) */
export const LEARN_DRILLS = 10; // one drill round (ROUND in PhrasesView): the pattern's sentences come back in random order
