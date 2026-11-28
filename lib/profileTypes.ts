import type { Gender } from "./avatars";

/** Client-safe shapes for the profile page */
export type ProfileUser = { name: string; email: string; avatar: string | null; gender: Gender | null; createdAt: string };

export type Badge = {
  id: string;
  icon: string;
  title: string;
  jp: string;
  desc: string;
  current: number;
  target: number;
  unlocked: boolean;
};

export type ProfileStats = {
  patternsLearned: number;
  patternsTotal: number;
  levels: { level: number; name: string; learned: number; total: number }[];
  drillAttempts: number;
  drillCorrect: number;
  messagesSent: number;
  conversations: number;
  topicsTried: number;
  wordsSaved: number;
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
};

export type ProfileDTO = {
  user: ProfileUser;
  stats: ProfileStats;
  /** Last 35 days, oldest first */
  calendar: { day: string; drills: number; messages: number }[];
  badges: Badge[];
};
