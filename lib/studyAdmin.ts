import { prisma } from "@/lib/db";
import { dayKey, shiftDay } from "@/lib/activity";
import { TEST_COHORT, stageOf } from "@/lib/study";
import { patternsOf } from "@/lib/studySchedule";
import { ALL_TEST_ITEMS } from "@/data/studyTests";
import { APIR, SURVEY, BACKGROUND, CHECK, ATTENTION_ID, ATTENTION_ANSWER } from "@/data/studyQuestionnaires";

/**
 * Admin view of the research study: participants with their progress, manual reminders, and CSV exports for the
 * analysis. Exports identify people only by participant code (e.g. JP-03), never by name or email.
 */

type P = Awaited<ReturnType<typeof loadParticipants>>[number];

async function loadParticipants() {
  return prisma.studyParticipant.findMany({
    orderBy: { createdAt: "asc" },
    include: { user: { select: { id: true, name: true, email: true, cohort: true, createdAt: true, studySessions: { orderBy: { day: "asc" } } } } },
  });
}

const isTest = (p: { user: { cohort: string | null } }) => p.user.cohort === TEST_COHORT;

/** Participant codes: site + running number in order of registration (JP-01, ID-01, OTHER-01…); test accounts get TEST-01… and don't use up a number */
function codes(ps: { userId: string; site: string; user: { cohort: string | null } }[]): Map<string, string> {
  const n: Record<string, number> = {};
  const out = new Map<string, string>();
  for (const p of ps) {
    const prefix = isTest(p) ? "TEST" : p.site;
    n[prefix] = (n[prefix] ?? 0) + 1;
    out.set(p.userId, `${prefix}-${String(n[prefix]).padStart(2, "0")}`);
  }
  return out;
}

export type StudyParticipantRow = {
  userId: string;
  code: string;
  name: string;
  email: string;
  site: string;
  city: string;
  country: string;
  group: number | null;
  stage: string;
  eligible: boolean | null;
  registeredAt: string;
  daysDone: number;
  /** "Day 3 in progress", "Day 2 done", "Finished"… */
  progress: string;
  lastActivity: string | null;
  /** Eligible, not finished, and nothing since the day after the last finished day (or day 1 never started for 2+ days) */
  stuck: boolean;
  remindedAt: string | null;
};

function progressOf(p: P): { daysDone: number; progress: string; last: Date | null; nextOpenSince: string | null } {
  const sessions = p.user.studySessions;
  const done = sessions.filter((s) => s.completedAt);
  const open = sessions.find((s) => !s.completedAt);
  const lastDone = done.at(-1);
  const times = sessions.flatMap((s) => [s.startedAt, s.completedAt]).filter((d): d is Date => !!d);
  const last = times.length ? new Date(Math.max(...times.map((d) => d.getTime()))) : null;
  // Finished = the final day (the only session without a pattern set) is done
  if (done.some((s) => s.set === null)) return { daysDone: done.length, progress: "Finished", last, nextOpenSince: null };
  if (open) return { daysDone: done.length, progress: `Day ${open.day} in progress`, last, nextOpenSince: null };
  if (lastDone) return { daysDone: done.length, progress: `Day ${lastDone.day} done`, last, nextOpenSince: shiftDay(dayKey(lastDone.completedAt!), 1) };
  return { daysDone: 0, progress: p.eligible ? "Not started" : "—", last, nextOpenSince: p.consentAt ? dayKey(p.consentAt) : null };
}

export async function studyParticipants(): Promise<StudyParticipantRow[]> {
  const ps = await loadParticipants();
  const code = codes(ps);
  const today = dayKey();
  const activity = await prisma.activityDay.groupBy({ by: ["userId"], where: { userId: { in: ps.map((p) => p.userId) } }, _max: { day: true } });
  const lastDay = new Map(activity.map((a) => [a.userId, a._max.day]));
  return ps.map((p) => {
    const pr = progressOf(p);
    const sessionDay = pr.last ? dayKey(pr.last) : null;
    const act = [lastDay.get(p.userId), sessionDay].filter(Boolean).sort().at(-1) ?? null;
    const open = p.user.studySessions.find((s) => !s.completedAt);
    // Stuck: the next day has been open since before today and nothing happened today; or a day started before today and left unfinished
    const stuck =
      !!p.eligible &&
      pr.progress !== "Finished" &&
      ((pr.nextOpenSince !== null && pr.nextOpenSince < today && act !== today) || (!!open && dayKey(open.startedAt) < today && act !== today));
    return {
      userId: p.userId,
      code: code.get(p.userId)!,
      name: p.user.name,
      email: p.user.email,
      site: p.site,
      city: p.city,
      country: p.country,
      group: p.group,
      stage: stageOf(p),
      eligible: p.eligible,
      registeredAt: p.createdAt.toISOString(),
      daysDone: pr.daysDone,
      progress: pr.progress,
      lastActivity: act,
      stuck,
      remindedAt: p.remindedAt?.toISOString() ?? null,
    };
  });
}

export async function sendStudyReminder(userId: string): Promise<{ ok: true } | { error: string }> {
  const p = await prisma.studyParticipant.findUnique({ where: { userId }, include: { user: { select: { name: true, email: true } } } });
  if (!p || !p.eligible) return { error: "Not an active participant." };
  const { sendMail } = await import("@/lib/mailer");
  await sendMail(
    p.user.email,
    "Sakura is waiting for you 🌸",
    `Hi ${p.user.name},\n\nYour next short session in Nihongo Quest is ready (about 25 minutes). Whenever you have a moment, Sakura would love to practise with you again.\n\nIf you'd rather stop, that's completely fine. Just reply to this email.\n\nThank you for taking part!\nNihongo Quest`,
  );
  await prisma.studyParticipant.update({ where: { userId }, data: { remindedAt: new Date() } });
  return { ok: true };
}

// ---------- CSV exports ----------

const cell = (v: unknown): string => {
  if (v === null || v === undefined) return "";
  const s = v instanceof Date ? v.toISOString() : typeof v === "object" ? JSON.stringify(v) : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (header: string[], rows: unknown[][]) => [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";

export const EXPORTS = ["participants", "sessions", "tests", "apir", "check", "survey", "turns", "events"] as const;
export type ExportName = (typeof EXPORTS)[number];

/** The study day (and its condition) an event belongs to: the latest session started at or before it */
function sessionAt(sessions: { day: number; condition: string | null; startedAt: Date }[], at: Date) {
  return [...sessions].reverse().find((s) => s.startedAt <= at) ?? null;
}

const mean = (vals: number[]) => (vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 1000) / 1000 : null);

export async function studyExport(name: ExportName, origin: string): Promise<string> {
  // Researcher test accounts (User.cohort = "test") never reach the analysis
  const ps = (await loadParticipants()).filter((p) => !isTest(p));
  const code = codes(ps);
  const ids = ps.map((p) => p.userId);
  const sessionsOf = new Map(ps.map((p) => [p.userId, p.user.studySessions]));

  if (name === "participants") {
    const bg = await prisma.studyResponse.findMany({ where: { userId: { in: ids }, kind: "background" } });
    const bgOf = new Map(bg.map((r) => [r.userId, r.answers as Record<string, unknown>]));
    return csv(
      ["code", "site", "city", "country", "group", "eligible", "japanese_level", "english_reading", ...BACKGROUND.questions.map((q) => q.id), "registered_at", "email_confirmed_at", "consent_at", "days_done", "devices", "reminded_at"],
      ps.map((p) => {
        const s = (p.screening ?? {}) as Record<string, unknown>;
        const b = bgOf.get(p.userId) ?? {};
        const sessions = p.user.studySessions;
        return [
          code.get(p.userId), p.site, p.city, p.country, p.group, p.eligible, s.japaneseLevel, s.englishReading,
          ...BACKGROUND.questions.map((q) => b[q.id]),
          p.createdAt, p.emailVerifiedAt, p.consentAt, sessions.filter((x) => x.completedAt).length,
          [...new Set(sessions.map((x) => x.device).filter(Boolean))].join(" | "), p.remindedAt,
        ];
      }),
    );
  }

  if (name === "sessions") {
    return csv(
      ["code", "group", "day", "plan", "set", "patterns", "condition", "date_jst", "started_at", "completed_at", "minutes", "device", "tasks_done"],
      ps.flatMap((p) =>
        p.user.studySessions.map((s) => [
          code.get(p.userId), p.group, s.day, s.protocol, s.set, s.set ? patternsOf(s.protocol, s.set).join(" + ") : "", s.condition, s.localDate, s.startedAt, s.completedAt,
          s.completedAt ? Math.round((s.completedAt.getTime() - s.startedAt.getTime()) / 60000) : "", s.device, Object.keys((s.tasks ?? {}) as object).join(" "),
        ]),
      ),
    );
  }

  if (name === "tests") {
    const items = new Map(ALL_TEST_ITEMS.map((i) => [i.id, i]));
    const rows = await prisma.studyTestAnswer.findMany({
      where: { userId: { in: ids } },
      orderBy: [{ userId: "asc" }, { createdAt: "asc" }],
      select: { id: true, userId: true, day: true, phase: true, set: true, itemId: true, kind: true, condition: true, transcript: true, match: true, choice: true, correct: true, skipped: true, createdAt: true, audioMime: true },
    });
    return csv(
      ["code", "phase", "day", "set", "item", "kind", "pattern", "condition", "expected_or_answer", "transcript", "auto_match", "choice", "correct", "skipped", "audio_url", "rater1_score", "rater2_score", "answered_at"],
      rows.map((r) => {
        const it = items.get(r.itemId);
        const key = it?.kind === "speak" ? it.expected : it?.kind === "listen" ? it.options[it.answer] : "";
        return [
          code.get(r.userId), r.phase, r.day, r.set, r.itemId, r.kind, it?.pattern, r.condition, key, r.transcript, r.match,
          r.choice === null ? "" : String.fromCharCode(97 + r.choice), r.correct, r.skipped,
          r.audioMime ? `${origin}/api/admin/study/audio/${r.id}` : "", "", "", r.createdAt,
        ];
      }),
    );
  }

  if (name === "apir" || name === "survey") {
    const qn = name === "apir" ? APIR : SURVEY;
    const rows = await prisma.studyResponse.findMany({ where: { userId: { in: ids }, kind: name }, orderBy: [{ userId: "asc" }, { day: "asc" }] });
    const factors = ["FL", "C", "H", "E"];
    return csv(
      ["code", "day", "condition", ...qn.questions.map((q) => q.id), ...(name === "apir" ? [...factors.map((f) => `${f}_mean`), "attention_ok"] : []), "answered_at"],
      rows.map((r) => {
        const a = r.answers as Record<string, unknown>;
        const means = name === "apir" ? factors.map((f) => mean(qn.questions.filter((q) => q.id.replace(/\d+$/, "") === f).map((q) => Number(a[q.id])))) : [];
        const attention = name === "apir" ? [Number(a[ATTENTION_ID]) === ATTENTION_ANSWER] : [];
        return [code.get(r.userId), r.day, r.condition, ...qn.questions.map((q) => a[q.id]), ...means, ...attention, r.createdAt];
      }),
    );
  }

  if (name === "check") {
    // Manipulation check: what the participant saw vs the day's condition (A should be "moved", B "still picture")
    const rows = await prisma.studyResponse.findMany({ where: { userId: { in: ids }, kind: "check" }, orderBy: [{ userId: "asc" }, { day: "asc" }] });
    const [moved, still] = (CHECK.questions[0] as { options: string[] }).options;
    return csv(
      ["code", "day", "condition", "answer", "matches_condition", "answered_at"],
      rows.map((r) => {
        const look = String((r.answers as Record<string, unknown>).look ?? "");
        const matches = look === moved ? r.condition === "A" : look === still ? r.condition === "B" : null;
        return [code.get(r.userId), r.day, r.condition, look, matches, r.createdAt];
      }),
    );
  }

  if (name === "turns") {
    const rows = await prisma.missionTurn.findMany({ where: { userId: { in: ids } }, orderBy: [{ userId: "asc" }, { createdAt: "asc" }] });
    return csv(
      ["code", "day", "condition", "mission", "step", "slot", "attempt", "accepted", "assisted", "hint_level", "response_ms", "spoken", "text", "corrected", "at"],
      rows.map((r) => {
        const s = sessionAt(sessionsOf.get(r.userId) ?? [], r.createdAt);
        return [code.get(r.userId), s?.day, s?.condition, r.missionId, r.stepIndex, r.slot, r.attempt, r.accepted, r.assisted, r.hintLevel, r.responseMs, r.spoken, r.text, r.corrected, r.createdAt];
      }),
    );
  }

  // events: drill answers and taps on Sakura
  const rows = await prisma.studyEvent.findMany({ where: { userId: { in: ids } }, orderBy: [{ userId: "asc" }, { createdAt: "asc" }] });
  return csv(
    ["code", "day", "condition", "type", "pattern", "item", "correct", "spoken", "almost", "region", "at"],
    rows.map((r) => {
      const d = r.data as Record<string, unknown>;
      return [code.get(r.userId), r.day, r.condition, r.type, d.slug, d.item, d.correct, d.spoken, d.almost, d.region, r.createdAt];
    }),
  );
}
