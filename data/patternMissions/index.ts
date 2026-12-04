import { PATTERN_MISSIONS_0_1 } from "./level0-1";
import { PATTERN_MISSIONS_2_3_6_8 } from "./level2-3-6-8";
import { PATTERN_MISSIONS_4_5 } from "./level4-5";
import { PATTERN_MISSIONS_ADDED } from "./added-dec-2026";
import type { PatternMissions } from "./types";

/** Conversation practice for every Yasashii Phrase pattern, keyed by pattern slug */
export const PATTERN_MISSIONS: PatternMissions[] = [...PATTERN_MISSIONS_0_1, ...PATTERN_MISSIONS_2_3_6_8, ...PATTERN_MISSIONS_4_5, ...PATTERN_MISSIONS_ADDED];

export const patternMissionsFor = (slug: string) => PATTERN_MISSIONS.find((p) => p.slug === slug)?.missions ?? [];

export type { PatternMissions };
