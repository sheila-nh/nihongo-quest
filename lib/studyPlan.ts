import { prisma } from "@/lib/db";
import { dayKey } from "@/lib/activity";
import { DEFAULT_SETTINGS, sanitizeSettings } from "@/lib/settings";
import { testsFor, type TestItem } from "@/data/studyTests";
import {
  IMPLEMENTED_KINDS,
  LEARN_DRILLS,
  STUDY_DAYS,
  STUDY_PATTERN_SLUGS,
  patternsOf,
  TEST_PHASE,
  dayPlan,
  fixedMissionId,
  tasksFor,
  type Condition,
  type TaskKind,
} from "@/lib/studySchedule";

/** Study calendar date: Japan time for every participant (also Indonesia, where the day changes at 22:00 WIB), like the streaks */
export function localDate(site: string, d = new Date()): string {
  return dayKey(d);
}

export type TaskDTO = {
  key: string;
  kind: TaskKind;
  slug?: string;
  title?: string;
  done: boolean;
  /** Not built yet (shown as "coming soon", doesn't hold the day back) */
  soon: boolean;
  /** learn tasks: drill answers this session (of LEARN_DRILLS) and whether the fixed scenario was completed */
  drills?: number;
  /** learn tasks: drill answers needed (LEARN_DRILLS) */
  drillsNeeded?: number;
  scenarioDone?: boolean;
  /** test tasks: items answered / total */
  answered?: number;
  total?: number;
  /** All earlier tasks of the day are done, so this one can be done now (tasks go in order) */
  available: boolean;
};
export type DayDTO = {
  day: number;
  status: "done" | "open" | "started" | "tomorrow" | "locked";
  condition: Condition | null;
  set: number | null;
  tasks: TaskDTO[];
};
export type StudyPlanDTO = { active: boolean; finished: boolean; group: number; days: DayDTO[]; /** last study day (YYYY-MM-DD, Japan) */ end: string };

type Participant = { userId: string; site: string; group: number | null; eligible: boolean | null; protocol: number };

async function participant(userId: string): Promise<(Participant & { group: number }) | null> {
  const p = await prisma.studyParticipant.findUnique({ where: { userId } });
  return p && p.eligible && p.group ? { ...p, group: p.group } : null;
}

/**
 * Researcher preview: accounts listed in STUDY_PREVIEW_EMAILS (comma-separated, set only in a local/test .env) can
 * start every day at once (no "opens tomorrow" / "finish the previous day first"). Task order inside a day stays.
 */
export async function studyPreview(userId: string): Promise<boolean> {
  const list = (process.env.STUDY_PREVIEW_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (!list.length) return false;
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  return !!u && list.includes(u.email.toLowerCase());
}

/** Is this user an eligible participant who hasn't finished day 5? (study limits apply) */
export async function studyActive(userId: string): Promise<boolean> {
  const p = await participant(userId);
  if (!p) return false;
  const last = await prisma.studySession.findUnique({ where: { userId_day: { userId, day: STUDY_DAYS } }, select: { completedAt: true } });
  return !last?.completedAt;
}

/**
 * Patterns a participant may open during the study: the sets of finished days, plus today's set once its pre-test is
 * done (so nobody practises a pattern before being tested on it)
 */
export async function allowedStudySlugs(userId: string): Promise<Set<string> | null> {
  if (!(await studyActive(userId))) return null;
  const sessions = await prisma.studySession.findMany({ where: { userId, set: { not: null } }, select: { set: true, protocol: true, completedAt: true, tasks: true } });
  const open = sessions.filter((s) => s.completedAt || ((s.tasks ?? {}) as Record<string, string>).pretest);
  return new Set(open.flatMap((s) => patternsOf(s.protocol, s.set!)));
}

/** The fixed scenario to use when a participant practises a study pattern (null = normal random pick) */
export async function studyMissionFor(userId: string, slug: string): Promise<string | null> {
  if (!(await studyActive(userId))) return null;
  return fixedMissionId(slug);
}

/** Update the finished tasks of an open session from the database (drill answers, completed scenarios) */
async function refreshSession(userId: string, group: number, session: { id: string; day: number; protocol: number; startedAt: Date; completedAt: Date | null; baseline: unknown; tasks: unknown }) {
  const done = { ...((session.tasks ?? {}) as Record<string, string>) };
  const defs = tasksFor(group, session.day, session.protocol);
  const detail: Record<string, { drills?: number; scenarioDone?: boolean; answered?: number; total?: number }> = {};
  const baseline = (session.baseline ?? {}) as Record<string, number>;
  for (const t of defs.filter((t) => t.kind === "learn")) {
    const slug = t.slug!;
    const prog = await prisma.patternProgress.findFirst({ where: { userId, pattern: { slug } }, select: { attempts: true } });
    const drills = Math.max(0, (prog?.attempts ?? 0) - (baseline[slug] ?? 0));
    const missionId = fixedMissionId(slug);
    const scenarioDone = !!missionId && (await prisma.conversation.count({ where: { userId, missionId, completedAt: { gte: session.startedAt } } })) > 0;
    detail[t.key] = { drills: Math.min(drills, LEARN_DRILLS), scenarioDone };
    if (!done[t.key] && drills >= LEARN_DRILLS && scenarioDone) done[t.key] = new Date().toISOString();
  }
  for (const t of defs) {
    if (t.kind === "test") {
      const ids = (await testItemsFor(userId, group, session.day, t.key)).map((x) => x.item.id);
      const total = ids.length;
      const answered = await prisma.studyTestAnswer.count({ where: { userId, phase: TEST_PHASE[t.key], itemId: { in: ids } } });
      detail[t.key] = { answered, total };
      if (!done[t.key] && answered >= total) done[t.key] = new Date().toISOString();
    } else if (t.kind === "background" || t.kind === "tutorial" || t.kind === "check" || t.kind === "apir" || t.kind === "survey") {
      const has = await prisma.studyResponse.count({ where: { userId, kind: t.kind, day: session.day } });
      if (!done[t.key] && has) done[t.key] = new Date().toISOString();
    }
  }
  const needed = defs.filter((t) => IMPLEMENTED_KINDS.has(t.kind));
  const complete = needed.length > 0 && needed.every((t) => done[t.key]);
  if (JSON.stringify(done) !== JSON.stringify(session.tasks ?? {}) || (complete && !session.completedAt)) {
    await prisma.studySession.update({ where: { id: session.id }, data: { tasks: done, ...(complete && !session.completedAt ? { completedAt: new Date() } : {}) } });
  }
  return { done, detail, completedAt: complete ? (session.completedAt ?? new Date()) : session.completedAt };
}

export async function studyPlan(userId: string): Promise<StudyPlanDTO | null> {
  const p = await participant(userId);
  if (!p) return null;
  const sessions = await prisma.studySession.findMany({ where: { userId }, orderBy: { day: "asc" } });
  const titles = new Map((await prisma.pattern.findMany({ where: { slug: { in: [...STUDY_PATTERN_SLUGS] } }, select: { slug: true, title: true } })).map((x) => [x.slug, x.title]));
  const today = localDate(p.site);
  const preview = await studyPreview(userId);
  const days: DayDTO[] = [];
  let prevDone: Date | null | undefined = undefined; // undefined = day 1 (nothing before it)
  for (let day = 1; day <= STUDY_DAYS; day++) {
    const { condition, set } = dayPlan(p.group, day);
    const s = sessions.find((x) => x.day === day);
    let done: Record<string, string> = {};
    let detail: Record<string, { drills?: number; scenarioDone?: boolean; answered?: number; total?: number }> = {};
    let completedAt: Date | null = null;
    if (s) {
      if (s.completedAt) {
        done = (s.tasks ?? {}) as Record<string, string>;
        completedAt = s.completedAt;
      } else {
        const r = await refreshSession(userId, p.group, s);
        done = r.done;
        detail = r.detail;
        completedAt = r.completedAt ?? null;
      }
    }
    let status: DayDTO["status"];
    if (completedAt) status = "done";
    else if (s) status = "started";
    else if (prevDone === undefined || preview) status = "open";
    else if (!prevDone) status = "locked";
    else status = localDate(p.site, prevDone) < today ? "open" : "tomorrow";
    let earlierDone = true;
    // A started day keeps the plan it began with; days not started yet use the participant's plan
    const tasks = tasksFor(p.group, day, s?.protocol ?? p.protocol).map<TaskDTO>((t) => {
      const dto: TaskDTO = {
        key: t.key,
        kind: t.kind,
        slug: t.slug,
        title: t.slug ? titles.get(t.slug) : undefined,
        done: !!done[t.key],
        soon: !IMPLEMENTED_KINDS.has(t.kind),
        available: earlierDone,
        ...(t.kind === "learn" ? { drillsNeeded: LEARN_DRILLS, drills: detail[t.key]?.drills ?? (done[t.key] ? LEARN_DRILLS : 0), scenarioDone: detail[t.key]?.scenarioDone ?? !!done[t.key] } : {}),
        ...(t.kind === "test" ? { answered: detail[t.key]?.answered ?? 0, total: detail[t.key]?.total ?? 0 } : {}),
      };
      if (IMPLEMENTED_KINDS.has(t.kind) && !done[t.key]) earlierDone = false;
      return dto;
    });
    days.push({ day, status, condition, set, tasks });
    prevDone = completedAt;
  }
  const finished = days[STUDY_DAYS - 1].status === "done";
  const { STUDY_END_DATE } = await import("@/lib/study");
  return { active: !finished, finished, group: p.group, days, end: STUDY_END_DATE };
}

function deviceOf(ua: string): string {
  const kind = /iPad|Tablet/i.test(ua) ? "tablet" : /Mobi|Android|iPhone/i.test(ua) ? "phone" : "desktop";
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "other";
  return `${kind} · ${browser}`;
}

/** Start a study day if it is open: records set, condition, baseline drill counts and device; applies the fixed settings */
export async function startStudyDay(userId: string, day: number, userAgent: string): Promise<{ ok: true } | { error: string }> {
  const plan = await studyPlan(userId);
  if (!plan) return { error: "Not in the study." };
  const d = plan.days.find((x) => x.day === day);
  if (!d) return { error: "Unknown day." };
  if (d.status === "started" || d.status === "done") return { ok: true };
  if (d.status !== "open") return { error: d.status === "tomorrow" ? "This day opens tomorrow." : "Please finish the previous day first." };
  const { studyDates, prettyDate } = await import("@/lib/study");
  const dates = await studyDates();
  if (!dates.open) return { error: `The study closed on ${prettyDate(dates.close)}. Thank you for taking part!` };
  const p = (await prisma.studyParticipant.findUnique({ where: { userId } }))!;
  const slugs = d.set ? patternsOf(p.protocol, d.set) : [];
  const progress = await prisma.patternProgress.findMany({ where: { userId, pattern: { slug: { in: slugs } } }, select: { attempts: true, pattern: { select: { slug: true } } } });
  const baseline = Object.fromEntries(slugs.map((slug) => [slug, progress.find((x) => x.pattern.slug === slug)?.attempts ?? 0]));
  await prisma.studySession.create({
    data: { userId, day, set: d.set, condition: d.condition, protocol: p.protocol, localDate: localDate(p.site), baseline, device: deviceOf(userAgent) },
  });
  // Fixed settings during the study (docx 20.4): polite, romaji + kana, translation, voice on, normal speed
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { settings: true } });
  const settings = { ...sanitizeSettings(user?.settings ?? DEFAULT_SETTINGS), register: "polite", scriptMode: "both", english: true, autoSpeak: true, slow: false };
  await prisma.user.update({ where: { id: userId }, data: { settings } });
  return { ok: true };
}

/** For the answer endpoints: the participant's group and the day's task, if that day is in progress and the task's turn has come */
export async function openTask(userId: string, day: number, key: string): Promise<{ group: number; condition: Condition | null; task: TaskDTO } | { error: string }> {
  const plan = await studyPlan(userId);
  if (!plan) return { error: "Not in the study." };
  const d = plan.days.find((x) => x.day === day);
  if (!d || d.status !== "started") return { error: "This day isn't open." };
  const task = d.tasks.find((t) => t.key === key);
  if (!task) return { error: "Unknown task." };
  if (!task.available) return { error: "Please finish the earlier steps first." };
  return { group: plan.group, condition: d.condition, task };
}

/**
 * The items of a test task for this participant: pre/post = the day's set in the plan that day was started with;
 * delayed = every set learned on days 1–4, each in its own plan (a participant may have day 1 in plan 1 and days 2–4
 * in plan 2), with the condition it was learned in.
 */
export async function testItemsFor(userId: string, group: number, day: number, key: string): Promise<{ item: TestItem; set: number; protocol: number; condition: Condition | null }[]> {
  if (key === "delayed") {
    const learned = await prisma.studySession.findMany({ where: { userId, day: { lt: STUDY_DAYS }, set: { not: null } }, orderBy: { day: "asc" }, select: { set: true, protocol: true, condition: true } });
    return learned.flatMap((s) => testsFor(s.protocol, s.set!).map((item) => ({ item, set: s.set!, protocol: s.protocol, condition: (s.condition as Condition | null) ?? null })));
  }
  const s = await prisma.studySession.findUnique({ where: { userId_day: { userId, day } }, select: { set: true, protocol: true, condition: true } });
  const set = s?.set ?? dayPlan(group, day).set;
  if (!set) return [];
  const protocol = s?.protocol ?? 1;
  return testsFor(protocol, set).map((item) => ({ item, set, protocol, condition: (s?.condition as Condition | null) ?? null }));
}
