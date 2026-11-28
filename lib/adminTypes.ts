import type { ProfileDTO } from "./profileTypes";

/** Client-safe shapes for the admin pages (never include password hashes) */
export type AdminRole = "ADMIN" | "LEARNER";

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: AdminRole;
  cohort: string | null;
  disabled: boolean;
  createdAt: string;
  /** Last local day with any practice ("YYYY-MM-DD"), null = never practised */
  lastActiveDay: string | null;
  activeDays: number;
  patternsLearned: number;
  drillAttempts: number;
  drillCorrect: number;
  messagesSent: number;
};

export type AdminUsersDTO = {
  users: AdminUserRow[];
  patternsTotal: number;
  summary: { total: number; learners: number; admins: number; disabled: number; active7d: number };
  cohorts: string[];
  /** The signed-in admin (they can't demote, deactivate or delete themselves) */
  meId: string;
};

export type AdminPatternProgress = {
  slug: string;
  title: string;
  alias: string;
  level: number;
  attempts: number;
  correct: number;
  lastPracticed: string | null;
};

export type AdminConversationRow = {
  id: string;
  mode: "SCENARIO" | "PATTERN";
  topic: string;
  level: string;
  createdAt: string;
  updatedAt: string;
  userMessages: number;
  totalMessages: number;
};

export type AdminUserDetailDTO = {
  user: AdminUserRow;
  profile: ProfileDTO;
  patterns: AdminPatternProgress[];
  conversations: AdminConversationRow[];
  meId: string;
};

export type AdminMessage = {
  id: string;
  role: "USER" | "TUTOR";
  text: string;
  createdAt: string;
  english: string | null;
  correction: { original: string; corrected: string; explanation: string } | null;
};
