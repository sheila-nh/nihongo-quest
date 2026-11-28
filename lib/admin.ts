import { prisma } from "./db";
import { dayKey } from "./activity";
import { buildProfile } from "./achievements";
import { LEARNED_AT } from "./phraseTypes";
import { scenarioById } from "./scenarios";
import type { ScenarioId } from "./types";
import type { AdminConversationRow, AdminMessage, AdminUserDetailDTO, AdminUserRow, AdminUsersDTO } from "./adminTypes";

/** Per-user practice numbers for many users at once (grouped queries, no N+1) */
async function userStats(userIds: string[]) {
  const where = { userId: { in: userIds } };
  const [progress, learned, activity, messages] = await Promise.all([
    prisma.patternProgress.groupBy({ by: ["userId"], where, _sum: { attempts: true, correct: true } }),
    prisma.patternProgress.groupBy({ by: ["userId"], where: { ...where, correct: { gte: LEARNED_AT }, pattern: { published: true } }, _count: { _all: true } }),
    prisma.activityDay.groupBy({ by: ["userId"], where, _count: { _all: true }, _max: { day: true } }),
    userIds.length
      ? prisma.$queryRaw<{ userId: string; n: bigint }[]>`
          SELECT c."userId" AS "userId", COUNT(*) AS n FROM "Message" m
          JOIN "Conversation" c ON c.id = m."conversationId"
          WHERE m.role = 'USER' AND c."userId" = ANY(${userIds})
          GROUP BY c."userId"`
      : Promise.resolve([]),
  ]);
  const by = <T extends { userId: string }>(rows: T[]) => new Map(rows.map((r) => [r.userId, r]));
  return { progress: by(progress), learned: by(learned), activity: by(activity), messages: by(messages) };
}

type UserRecord = { id: string; name: string; email: string; avatar: string | null; role: "ADMIN" | "LEARNER"; cohort: string | null; disabled: boolean; createdAt: Date };
const USER_SELECT = { id: true, name: true, email: true, avatar: true, role: true, cohort: true, disabled: true, createdAt: true } as const;

function toRow(u: UserRecord, s: Awaited<ReturnType<typeof userStats>>): AdminUserRow {
  const a = s.activity.get(u.id);
  const p = s.progress.get(u.id);
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    avatar: u.avatar,
    role: u.role,
    cohort: u.cohort,
    disabled: u.disabled,
    createdAt: u.createdAt.toISOString(),
    lastActiveDay: a?._max.day ?? null,
    activeDays: a?._count._all ?? 0,
    patternsLearned: s.learned.get(u.id)?._count._all ?? 0,
    drillAttempts: p?._sum.attempts ?? 0,
    drillCorrect: p?._sum.correct ?? 0,
    messagesSent: Number(s.messages.get(u.id)?.n ?? 0),
  };
}

export async function listUsers(meId: string): Promise<AdminUsersDTO> {
  const [users, patternsTotal] = await Promise.all([
    prisma.user.findMany({ select: USER_SELECT, orderBy: { createdAt: "desc" } }),
    prisma.pattern.count({ where: { published: true } }),
  ]);
  const stats = await userStats(users.map((u) => u.id));
  const rows = users.map((u) => toRow(u, stats));
  const t = new Date();
  const weekAgo = dayKey(new Date(t.getFullYear(), t.getMonth(), t.getDate() - 6));
  return {
    users: rows,
    patternsTotal,
    summary: {
      total: rows.length,
      learners: rows.filter((r) => r.role === "LEARNER").length,
      admins: rows.filter((r) => r.role === "ADMIN").length,
      disabled: rows.filter((r) => r.disabled).length,
      active7d: rows.filter((r) => r.lastActiveDay && r.lastActiveDay >= weekAgo).length,
    },
    cohorts: [...new Set(rows.map((r) => r.cohort).filter((c): c is string => !!c))].sort(),
    meId,
  };
}

export async function userDetail(id: string, meId: string): Promise<AdminUserDetailDTO | null> {
  const user = await prisma.user.findUnique({ where: { id }, select: USER_SELECT });
  if (!user) return null;
  const [stats, profile, patterns, conversations] = await Promise.all([
    userStats([id]),
    buildProfile(id),
    prisma.pattern.findMany({
      orderBy: { order: "asc" },
      select: { slug: true, title: true, alias: true, level: true, progress: { where: { userId: id } } },
    }),
    prisma.conversation.findMany({
      where: { userId: id },
      orderBy: { updatedAt: "desc" },
      include: { pattern: { select: { title: true } }, _count: { select: { messages: true } } },
    }),
  ]);
  if (!profile) return null;
  const userCounts = conversations.length
    ? await prisma.message.groupBy({ by: ["conversationId"], where: { role: "USER", conversationId: { in: conversations.map((c) => c.id) } }, _count: { _all: true } })
    : [];
  const userCount = new Map(userCounts.map((c) => [c.conversationId, c._count._all]));
  return {
    user: toRow(user, stats),
    profile,
    patterns: patterns.map((p) => ({
      slug: p.slug,
      title: p.title,
      alias: p.alias,
      level: p.level,
      attempts: p.progress[0]?.attempts ?? 0,
      correct: p.progress[0]?.correct ?? 0,
      lastPracticed: p.progress[0]?.lastPracticed?.toISOString() ?? null,
    })),
    conversations: conversations.map(
      (c): AdminConversationRow => ({
        id: c.id,
        mode: c.mode,
        topic: c.mode === "PATTERN" ? `🧩 ${c.pattern?.title ?? "Pattern practice"}` : (() => {
          const s = scenarioById(c.scenario as ScenarioId);
          return s ? `${s.emoji} ${s.label}` : c.scenario;
        })(),
        level: c.level,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
        userMessages: userCount.get(c.id) ?? 0,
        totalMessages: c._count.messages,
      }),
    ),
    meId,
  };
}

export async function conversationMessages(id: string): Promise<AdminMessage[] | null> {
  const conv = await prisma.conversation.findUnique({ where: { id }, include: { messages: { orderBy: { createdAt: "asc" } } } });
  if (!conv) return null;
  return conv.messages.map((m) => {
    const r = (m.reply ?? null) as { english?: string; correction?: { original?: string; corrected?: string; explanation?: string } } | null;
    const c = r?.correction;
    return {
      id: m.id,
      role: m.role,
      text: m.text,
      createdAt: m.createdAt.toISOString(),
      english: r?.english || null,
      correction: c?.corrected ? { original: c.original ?? "", corrected: c.corrected, explanation: c.explanation ?? "" } : null,
    };
  });
}

/** A readable temporary password (no look-alike characters) */
export function tempPassword(length = 10): string {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}
