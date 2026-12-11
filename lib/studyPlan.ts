import { prisma } from "@/lib/db";
import { dayKey } from "@/lib/activity";
import { DEFAULT_SETTINGS, sanitizeSettings } from "@/lib/settings";
import { finalCheckItems, testsFor, type TestItem } from "@/data/studyTests";
import {
  IMPLEMENTED_KINDS,
  LEARN_DRILLS,
  STUDY_PATTERN_SLUGS,
  STUDY_SETS_V2,
  patternsOf,
  TEST_PHASE,
  dayPlan,
  fixedMissionId,
  tasksFor,
  type Condition,
  type TaskDef,
  type TaskKind,
} from "@/lib/studySchedule";

/**
 * The 3-day challenge (from 11 Dec 2026): two learning days (one pattern each, moving Sakura one day and still Sakura
 * the other, AB/BA by group), each ending with the API-R, then a final day (final check + questionnaire + chat).
 * Days are laid out per participant from what they already did: someone with more learning days from the earlier
 * 5-day plan keeps them, and a Sakura version that never got its API-R gets one more lesson in that version followed by
 * the API-R at the start of the final day (no quizzes for that lesson, and it is not in the final check).
 */
export const LEARNING_DAYS = 2;
type DayDef = { day: number; condition: Condition | null; set: number | null; protocol: number; final: boolean; tasks: TaskDef[] };
type SessionRow = { day: number; set: number | null; protocol: number; condition: string | null; completedAt: Date | null; tasks: unknown };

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
  /** The last day: final check, questionnaire (and, if needed, one more lesson + API-R first) */
  final: boolean;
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

/** Is this user an eligible participant who hasn't finished the final day? (study limits apply) */
export async function studyActive(userId: string): Promise<boolean> {
  const p = await participant(userId);
  if (!p) return false;
  // The final day is the only session without a pattern set
  const finalDone = await prisma.studySession.count({ where: { userId, set: null, completedAt: { not: null } } });
  return finalDone === 0;
}

/** The participant's days, from the sessions they already have (see LEARNING_DAYS) */
export function layoutDays(group: number, protocol: number, sessions: SessionRow[]): DayDef[] {
  const learning = sessions.filter((s) => s.set !== null);
  const nLearn = Math.max(LEARNING_DAYS, ...learning.map((s) => s.day));
  const days: DayDef[] = [];
  for (let day = 1; day <= nLearn; day++) {
    const s = sessions.find((x) => x.day === day && x.set !== null);
    if (s?.completedAt) {
      // A finished day stays as it was done: its API-R only if one was actually answered that day
      const doneKeys = (s.tasks ?? {}) as Record<string, string>;
      const learn = tasksFor(group, day, s.protocol).filter((t) => t.kind !== "apir");
      days.push({ day, condition: (s.condition as Condition | null) ?? null, set: s.set, protocol: s.protocol, final: false, tasks: [...learn, ...(doneKeys.apir ? [{ key: "apir", kind: "apir" as const }] : [])] });
      continue;
    }
    const plan = s ? { condition: (s.condition as Condition | null) ?? null, set: s.set } : dayPlan(group, day);
    const proto = s?.protocol ?? protocol;
    const learn = tasksFor(group, day, proto).filter((t) => t.kind !== "apir");
    days.push({ day, condition: plan.condition, set: plan.set, protocol: proto, final: false, tasks: [...learn, { key: "apir", kind: "apir" }] });
  }
  // A Sakura version without an API-R gets one more lesson in that version + the API-R on the final day
  const covered = new Set(days.filter((d) => d.tasks.some((t) => t.kind === "apir")).map((d) => d.condition));
  const missing = [...new Set(days.map((d) => d.condition))].find((c) => c && !covered.has(c)) ?? null;
  const learned = new Set(days.flatMap((d) => (d.set ? patternsOf(d.protocol, d.set) : [])));
  const extra = missing ? (Object.values(STUDY_SETS_V2).flat().find((slug) => !learned.has(slug)) ?? null) : null;
  days.push({
    day: nLearn + 1,
    condition: missing,
    set: null,
    protocol,
    final: true,
    tasks: [
      ...(extra ? [{ key: `learn:${extra}`, kind: "learn" as const, slug: extra }, { key: "apir", kind: "apir" as const }] : []),
      { key: "delayed", kind: "test" },
      { key: "survey", kind: "survey" },
      { key: "interview", kind: "interview" },
    ],
  });
  return days;
}

async function daysOf(userId: string, p: { group: number; protocol: number }) {
  const sessions = await prisma.studySession.findMany({ where: { userId }, orderBy: { day: "asc" } });
  return { sessions, defs: layoutDays(p.group, p.protocol, sessions) };
}

/**
 * Patterns a participant may open during the study: the sets of finished days, plus today's set once its pre-test is
 * done (so nobody practises a pattern before being tested on it)
 */
export async function allowedStudySlugs(userId: string): Promise<Set<string> | null> {
  if (!(await studyActive(userId))) return null;
  const sessions = await prisma.studySession.findMany({ where: { userId }, select: { set: true, protocol: true, completedAt: true, tasks: true, baseline: true } });
  const open = sessions.filter((s) => s.set !== null && (s.completedAt || ((s.tasks ?? {}) as Record<string, string>).pretest));
  // The final day's extra lesson (no pre-test) opens when that day starts: its pattern is in the session's baseline
  const extra = sessions.filter((s) => s.set === null).flatMap((s) => Object.keys((s.baseline ?? {}) as object));
  return new Set([...open.flatMap((s) => patternsOf(s.protocol, s.set!)), ...extra]);
}

/** The fixed scenario to use when a participant practises a study pattern (null = normal random pick) */
export async function studyMissionFor(userId: string, slug: string): Promise<string | null> {
  if (!(await studyActive(userId))) return null;
  return fixedMissionId(slug);
}

/** Update the finished tasks of an open session from the database (drill answers, completed scenarios) */
async function refreshSession(userId: string, group: number, session: { id: string; day: number; protocol: number; startedAt: Date; completedAt: Date | null; baseline: unknown; tasks: unknown }, defs: TaskDef[]) {
  const done = { ...((session.tasks ?? {}) as Record<string, string>) };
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
  const { sessions, defs: layout } = await daysOf(userId, p);
  const titles = new Map((await prisma.pattern.findMany({ where: { slug: { in: [...STUDY_PATTERN_SLUGS] } }, select: { slug: true, title: true } })).map((x) => [x.slug, x.title]));
  const today = localDate(p.site);
  const preview = await studyPreview(userId);
  const days: DayDTO[] = [];
  let prevDone: Date | null | undefined = undefined; // undefined = day 1 (nothing before it)
  for (const def of layout) {
    const { day, condition, set } = def;
    const s = sessions.find((x) => x.day === day);
    let done: Record<string, string> = {};
    let detail: Record<string, { drills?: number; scenarioDone?: boolean; answered?: number; total?: number }> = {};
    let completedAt: Date | null = null;
    if (s) {
      if (s.completedAt) {
        done = (s.tasks ?? {}) as Record<string, string>;
        completedAt = s.completedAt;
      } else {
        const r = await refreshSession(userId, p.group, s, def.tasks);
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
    const tasks = def.tasks.map<TaskDTO>((t) => {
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
    days.push({ day, final: def.final, status, condition, set, tasks });
    prevDone = completedAt;
  }
  const finished = days.at(-1)!.status === "done";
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
  const def = layoutDays(plan.group, p.protocol, await prisma.studySession.findMany({ where: { userId } })).find((x) => x.day === day)!;
  // Baseline drill counts for this day's lessons (also the final day's extra lesson, which marks it as open)
  const slugs = def.tasks.filter((t) => t.kind === "learn").map((t) => t.slug!);
  const progress = await prisma.patternProgress.findMany({ where: { userId, pattern: { slug: { in: slugs } } }, select: { attempts: true, pattern: { select: { slug: true } } } });
  const baseline = Object.fromEntries(slugs.map((slug) => [slug, progress.find((x) => x.pattern.slug === slug)?.attempts ?? 0]));
  await prisma.studySession.create({
    data: { userId, day, set: def.set, condition: def.condition, protocol: def.protocol, localDate: localDate(p.site), baseline, device: deviceOf(userAgent) },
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
 * delayed (final check) = every set learned on a learning day, each in its own plan (a participant may have day 1 in
 * plan 1 and later days in plan 2), with the condition it was learned in.
 */
export async function testItemsFor(userId: string, group: number, day: number, key: string): Promise<{ item: TestItem; set: number; protocol: number; condition: Condition | null }[]> {
  if (key === "delayed") {
    // Every learning day (the final day's extra lesson has no pre-test, so it is not in the final check)
    const learned = await prisma.studySession.findMany({ where: { userId, set: { not: null } }, orderBy: { day: "asc" }, select: { set: true, protocol: true, condition: true } });
    return learned.flatMap((s) => finalCheckItems(s.protocol, s.set!).map((item) => ({ item, set: s.set!, protocol: s.protocol, condition: (s.condition as Condition | null) ?? null })));
  }
  const s = await prisma.studySession.findUnique({ where: { userId_day: { userId, day } }, select: { set: true, protocol: true, condition: true } });
  const set = s?.set ?? dayPlan(group, day).set;
  if (!set) return [];
  const protocol = s?.protocol ?? 1;
  return testsFor(protocol, set).map((item) => ({ item, set, protocol, condition: (s?.condition as Condition | null) ?? null }));
}
