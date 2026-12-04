"use client";

import type { AvatarMood, Gesture, Pose } from "./Avatar";
import type { Settings } from "@/lib/settings";
import type { ScenarioId } from "@/lib/types";
import type { Vocab } from "@/lib/types";
import type { Gender } from "@/lib/avatars";
import type { Equipped } from "@/lib/wardrobe";

export type ShellUser = { name: string; email: string; avatar: string | null; gender: Gender | null; role?: "ADMIN" | "LEARNER" };

/** What every view gets from the AppShell */
export type AppApi = {
  settings: Settings;
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void;
  /** Speak Japanese with the avatar; `id` lets a view show which item is playing */
  speak: (text: string, opts?: { id?: string; mood?: AvatarMood; lang?: "ja" | "en"; slow?: boolean }) => Promise<void>;
  /** Fetch speech audio ahead of time (next lesson line) */
  prefetchSpeech: (text: string, lang?: "ja" | "en") => void;
  stopSpeaking: () => void;
  speakingId: string | null;
  setMood: (m: AvatarMood) => void;
  /** Sakura acts as if listening while the learner speaks (Perxona) */
  setListening: (on: boolean) => void;
  /** Sakura's body language: one-shot gestures and held poses */
  gesture: (g: Gesture) => void;
  setPose: (p: Pose) => void;
  words: Vocab[];
  saveWord: (v: Vocab) => void;
  removeWord: (word: string) => void;
  /** Jump to the Conversation tab and start practising a pattern */
  practisePattern: (slug: string) => void;
  /** Open a Yasashii Phrase pattern page (from the home road map) */
  openPattern: (slug: string) => void;
  /** Back to the home road map */
  goHome: () => void;
  /** Research study running for this participant: Home shows the study plan, topics and the register switch are hidden */
  studyActive: boolean;
  /** Study tutorial: show Sakura embodied (false) or still (true) for a moment regardless of the day's condition; null = back to normal */
  setStillOverride: (still: boolean | null) => void;
  /** Start a new scenario of a conversation topic (from the home road map) */
  startTopic: (scenario: ScenarioId) => void;
  /** Show a short line in Sakura's speech bubble over the classroom (null hides it) */
  say: (text: string | null) => void;
  /** Slot in the mode bar where the active view can portal its own controls */
  toolbarEl: HTMLElement | null;
  /** Bottom-right corner of Sakura's stage: views portal small status chips here (e.g. the lesson walkthrough) */
  stageCornerEl: HTMLElement | null;
  /** Portal slot in the stage's top-right corner (phones: the pattern's level) */
  stageTopEl: HTMLElement | null;
  user: ShellUser | null;
  /** Reflect profile edits (name, icon, gender) in the header */
  updateUser: (u: Partial<ShellUser>) => void;
  /** Wardrobe: what Sakura wears, how many items wait to be claimed, and a refresh after badges may change */
  equipped: Equipped;
  setEquipped: (e: Equipped) => void;
  wardrobeClaimable: number;
  refreshWardrobe: () => void;
};
