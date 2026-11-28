import { prisma } from "./db";
import { dayKey } from "./activity";
import { isGender } from "./avatars";
import { LEARNED_AT, LEVEL_NAMES } from "./phraseTypes";
import type { Badge, ProfileDTO, ProfileStats } from "./profileTypes";

const CALENDAR_DAYS = 35;

function shiftDay(key: string, delta: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d + delta));
}

/** Current streak (ending today, or yesterday if nothing yet today) and longest streak */
function streaks(days: Set<string>) {
  const today = dayKey();
  let cur = 0;
  let k = days.has(today) ? today : shiftDay(today, -1);
  while (days.has(k)) {
    cur++;
    k = shiftDay(k, -1);
  }
  let longest = 0;
  for (const d of days) {
    if (days.has(shiftDay(d, -1))) continue; // not the start of a run
    let len = 0;
    let x = d;
    while (days.has(x)) {
      len++;
      x = shiftDay(x, 1);
    }
    longest = Math.max(longest, len);
  }
  return { cur, longest };
}

export async function buildProfile(userId: string): Promise<ProfileDTO | null> {
  const [user, patterns, progress, messagesSent, conversations, topics, wordsSaved, activity] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.pattern.findMany({ where: { published: true }, select: { id: true, level: true }, orderBy: { order: "asc" } }),
    prisma.patternProgress.findMany({ where: { userId } }),
    prisma.message.count({ where: { role: "USER", conversation: { userId } } }),
    prisma.conversation.count({ where: { userId, messages: { some: { role: "USER" } } } }),
    prisma.conversation.findMany({
      where: { userId, mode: "SCENARIO", messages: { some: { role: "USER" } } },
      distinct: ["scenario"],
      select: { scenario: true },
    }),
    prisma.savedWord.count({ where: { userId } }),
    prisma.activityDay.findMany({ where: { userId }, orderBy: { day: "asc" } }),
  ]);
  if (!user) return null;

  // Only patterns learners can see count towards "learned" (hidden ones keep their progress rows)
  const visible = new Set(patterns.map((p) => p.id));
  const learnedIds = new Set(progress.filter((p) => p.correct >= LEARNED_AT && visible.has(p.patternId)).map((p) => p.patternId));
  const levelNums = [...new Set(patterns.map((p) => p.level))].sort((a, b) => a - b);
  const levels = levelNums.map((level) => {
    const inLevel = patterns.filter((p) => p.level === level);
    return { level, name: LEVEL_NAMES[level]?.name ?? `Level ${level}`, learned: inLevel.filter((p) => learnedIds.has(p.id)).length, total: inLevel.length };
  });
  const days = new Set(activity.filter((a) => a.drills + a.messages > 0).map((a) => a.day));
  const { cur, longest } = streaks(days);

  const stats: ProfileStats = {
    patternsLearned: learnedIds.size,
    patternsTotal: patterns.length,
    levels,
    drillAttempts: progress.reduce((n, p) => n + p.attempts, 0),
    drillCorrect: progress.reduce((n, p) => n + p.correct, 0),
    messagesSent,
    conversations,
    topicsTried: topics.length,
    wordsSaved,
    currentStreak: cur,
    longestStreak: longest,
    activeDays: days.size,
  };

  const byDay = new Map(activity.map((a) => [a.day, a]));
  const today = dayKey();
  const calendar = Array.from({ length: CALENDAR_DAYS }, (_, i) => {
    const day = shiftDay(today, i - (CALENDAR_DAYS - 1));
    const a = byDay.get(day);
    return { day, drills: a?.drills ?? 0, messages: a?.messages ?? 0 };
  });

  return {
    user: { name: user.name, email: user.email, avatar: user.avatar, gender: isGender(user.gender) ? user.gender : null, createdAt: user.createdAt.toISOString() },
    stats,
    calendar,
    badges: badgesFor(stats),
  };
}

function badgesFor(s: ProfileStats): Badge[] {
  const level0 = s.levels.find((l) => l.level === 0);
  const b = (id: string, icon: string, title: string, jp: string, desc: string, current: number, target: number): Badge => ({
    id,
    icon,
    title,
    jp,
    desc,
    current: Math.min(current, target),
    target,
    unlocked: current >= target,
  });
  return [
    b("first-hello", "👋", "First hello", "はじめまして", "Send your first message to Sakura", s.messagesSent, 1),
    b("first-correct", "⭕", "First correct", "せいかい", "Get a drill answer right", s.drillCorrect, 1),
    b("first-pattern", "🌱", "First pattern", "はじめの一歩", "Learn your first Yasashii Phrase pattern", s.patternsLearned, 1),
    b("starter-clear", "🎌", "Starter clear", "スタート", "Learn every Level 0 pattern", level0?.learned ?? 0, level0?.total ?? 1),
    b("phrase-bloom", "🌸", "Phrase bloom", "さくら満開", "Learn 10 patterns", s.patternsLearned, 10),
    b("hard-worker", "✍️", "Hard worker", "がんばりや", "Answer 100 drills", s.drillAttempts, 100),
    b("chatterbox", "💬", "Chatterbox", "おしゃべり", "Send 50 messages", s.messagesSent, 50),
    b("explorer", "🗺️", "Explorer", "たんけん", "Chat on 5 different topics", s.topicsTried, 5),
    b("collector", "📒", "Word collector", "ことば集め", "Save 10 words", s.wordsSaved, 10),
    b("streak-3", "🔥", "3-day streak", "三日連続", "Practise 3 days in a row", s.longestStreak, 3),
    b("streak-7", "🏮", "7-day streak", "一週間", "Practise 7 days in a row", s.longestStreak, 7),
    b("master", "👑", "Yasashii master", "マスター", "Learn every pattern", s.patternsLearned, s.patternsTotal || 1),
  ];
}
