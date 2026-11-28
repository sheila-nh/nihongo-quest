import type { Level, ScenarioId } from "./types";

export type ScriptMode = "both" | "romaji" | "kana";
export type Register = "polite" | "casual";

export type Settings = {
  level: Level;
  scenario: ScenarioId;
  /** both = Japanese + romaji, romaji = romaji only, kana = Japanese only */
  scriptMode: ScriptMode;
  /** Show kanji (with furigana) instead of converting everything to kana */
  showKanji: boolean;
  register: Register;
  english: boolean;
  autoSpeak: boolean;
  slow: boolean;
  /** Yasashii Phrase: answer by speaking (false = "I can't speak now", type instead) */
  speakMode: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  level: "N5",
  scenario: "self-intro",
  scriptMode: "both",
  showKanji: false,
  register: "polite",
  english: true,
  autoSpeak: true,
  slow: false,
  speakMode: true,
};

const pick = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(v as T) ? (v as T) : fallback;

/** Merge stored/incoming JSON with defaults, dropping anything invalid */
export function sanitizeSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const bool = (k: keyof Settings) => (typeof r[k] === "boolean" ? (r[k] as boolean) : (DEFAULT_SETTINGS[k] as boolean));
  return {
    level: pick(r.level, ["N5", "N4", "N3"] as const, DEFAULT_SETTINGS.level),
    scenario: pick(r.scenario, ["free", "self-intro", "restaurant", "konbini", "directions", "weekend", "grammar"] as const, DEFAULT_SETTINGS.scenario),
    scriptMode: pick(r.scriptMode, ["both", "romaji", "kana"] as const, DEFAULT_SETTINGS.scriptMode),
    showKanji: bool("showKanji"),
    register: pick(r.register, ["polite", "casual"] as const, DEFAULT_SETTINGS.register),
    english: bool("english"),
    autoSpeak: bool("autoSpeak"),
    slow: bool("slow"),
    speakMode: bool("speakMode"),
  };
}
