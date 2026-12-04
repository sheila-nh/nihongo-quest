import type { Conversation, Pattern, Prisma } from "@prisma/client";
import { prisma } from "./db";
import { MISSION_TOPICS, type Mission } from "@/data/missions";
import { PATTERN_MISSIONS } from "@/data/patternMissions";
import { render, toRomaji, toRuby } from "./japanese";
import { renderChip, replyExtras } from "./mixedText";
import { judgeMissionAnswer } from "./llm";
import type { Settings } from "./settings";
import type { MissionDTO, MissionProgressDTO, MissionSummaryStep } from "./missionTypes";
import type { TutorReply } from "./types";

/**
 * Guided missions: the server owns the script (which step the learner is on); the LLM only judges whether an
 * answer meets the step's goal and writes Sakura's short reaction. The next question always comes from the script.
 */

type Entry = { mission: Mission; group: string };
const ENTRIES = new Map<string, Entry>();
for (const t of MISSION_TOPICS) for (const m of t.missions) ENTRIES.set(m.id, { mission: m, group: t.id });
for (const p of PATTERN_MISSIONS) for (const m of p.missions) ENTRIES.set(m.id, { mission: m, group: `pattern:${p.slug}` });

const GROUPS = new Map<string, string[]>();
for (const [id, e] of ENTRIES) GROUPS.set(e.group, [...(GROUPS.get(e.group) ?? []), id]);

/** After this many misses on one step, Sakura gives the model answer and moves on */
const MAX_TRIES = 2;

export const missionById = (id: string | null | undefined) => (id ? ENTRIES.get(id)?.mission ?? null : null);

/** The mission group for a new conversation: a roleplay topic or a pattern (null = open-ended, e.g. Free talk) */
export function missionGroupFor(scenario: string, patternSlug?: string | null): string | null {
  const group = patternSlug ? `pattern:${patternSlug}` : scenario;
  return GROUPS.has(group) ? group : null;
}

async function completedIds(userId: string, ids: string[]) {
  const rows = await prisma.conversation.findMany({
    where: { userId, missionId: { in: ids }, completedAt: { not: null } },
    select: { missionId: true },
    distinct: ["missionId"],
  });
  return new Set(rows.map((r) => r.missionId!));
}

/** Pick a scenario at random, preferring ones not completed yet and never repeating the last one played */
export async function pickMission(userId: string, group: string): Promise<Mission> {
  const ids = GROUPS.get(group)!;
  const [done, last] = await Promise.all([
    completedIds(userId, ids),
    prisma.conversation.findFirst({ where: { userId, missionId: { in: ids } }, orderBy: { createdAt: "desc" }, select: { missionId: true } }),
  ]);
  const notLast = ids.filter((id) => id !== last?.missionId);
  const pool = notLast.filter((id) => !done.has(id));
  const from = pool.length ? pool : notLast.length ? notLast : ids;
  return ENTRIES.get(from[Math.floor(Math.random() * from.length)])!.mission;
}

export async function missionProgress(userId: string): Promise<MissionProgressDTO> {
  const rows = await prisma.conversation.findMany({ where: { userId, missionId: { not: null }, completedAt: { not: null } }, select: { missionId: true }, distinct: ["missionId"] });
  const out: MissionProgressDTO = {};
  for (const [group, ids] of GROUPS) out[group] = { done: 0, total: ids.length };
  for (const r of rows) {
    const e = ENTRIES.get(r.missionId!);
    if (e) out[e.group].done++;
  }
  return out;
}

type State = { filled: string[]; tries: number };
const readState = (c: Pick<Conversation, "missionState">): State => {
  const s = (c.missionState ?? {}) as Partial<State>;
  return { filled: Array.isArray(s.filled) ? s.filled : [], tries: typeof s.tries === "number" ? s.tries : 0 };
};

const RESPONSE_START = /^(はい|いいえ|いいですよ|いいですね|もちろん|そうです|そうですか|大丈夫|ありがとう|どういたしまして|じゃあ|では|わかりました|かしこまりました|申し訳|すみません|お待たせ|よかった|本当|やった|私も|それは)/;
/** Does this scripted line already react to what the learner said? */
const respondsAlready = (line: string) => {
  const first = line.split(/[。！？!?]/)[0];
  return RESPONSE_START.test(line) || /ですね$|ですか$/.test(first) && first.length <= 12;
};

/** First step at or after `from` whose slot hasn't been answered yet */
const nextOpenStep = (m: Mission, from: number, filled: string[]) => {
  let i = from;
  while (i < m.steps.length && filled.includes(m.steps[i].slot)) i++;
  return i;
};

async function tutorReply(ja: string, en: string, extra: Partial<TutorReply> = {}): Promise<TutorReply> {
  const base = { expression: "happy" as const, japanese: ja, english: en, tip: "", correction: { original: "", corrected: "", explanation: "" }, vocab: [], ...extra };
  const [ruby, romaji, extras] = await Promise.all([toRuby(ja), toRomaji(ja), replyExtras(base)]);
  return { ...base, ...extras, ruby, romaji };
}

/** Sakura's opening line comes straight from the script (no LLM call, so it's instant) */
export async function openingReply(m: Mission) {
  return tutorReply(m.steps[0].ask.ja, m.steps[0].ask.en);
}

export async function missionDTO(c: Conversation, retry = false): Promise<MissionDTO | null> {
  const entry = c.missionId ? ENTRIES.get(c.missionId) : undefined;
  if (!entry) return null;
  const m = entry.mission;
  const { filled } = readState(c);
  const completed = !!c.completedAt;
  const ids = GROUPS.get(entry.group)!;
  const done = await completedIds(c.userId, ids);
  const step = completed ? null : m.steps[c.missionStep];
  return {
    id: m.id,
    title: m.title,
    scene: m.scene,
    sakuraRole: m.sakuraRole,
    total: m.steps.length,
    stepIndex: completed ? m.steps.length : c.missionStep,
    done: m.steps.map((s, i) => completed || i < c.missionStep || filled.includes(s.slot)),
    step: step
      ? {
          goal: step.goal,
          hints: step.hints,
          hintsRendered: await Promise.all(step.hints.map((h) => renderChip(h))),
          example: step.example,
          exampleRendered: await render(step.example.ja),
        }
      : null,
    retry,
    completed,
    stars: { done: done.size, total: ids.length },
    summary: completed ? await missionSummary(c.id, m) : null,
  };
}

async function missionSummary(conversationId: string, m: Mission): Promise<MissionSummaryStep[]> {
  const turns = await prisma.missionTurn.findMany({ where: { conversationId }, orderBy: { createdAt: "asc" } });
  return Promise.all(m.steps.map(async (s, i) => {
    const mine = turns.filter((t) => t.stepIndex === i);
    const final = mine.find((t) => t.accepted || t.assisted) ?? mine[mine.length - 1];
    const skippedBy = !mine.length ? turns.find((t) => t.alsoFilled.includes(s.slot)) : undefined;
    return {
      goal: s.goal,
      answer: final?.text ?? null,
      corrected: final?.corrected ?? null,
      correctedRendered: final?.corrected ? await render(final.corrected) : null,
      assisted: !!final?.assisted,
      skipped: !!skippedBy,
    };
  }));
}

type TurnInput = { text: string; hintLevel: number; responseMs: number | null; spoken?: boolean };

/** One learner answer in a mission: judge it, move the script on, store Sakura's reply and the research log row */
export async function missionTurn(conv: Conversation & { pattern: Pattern | null }, settings: Settings, input: TurnInput) {
  const m = missionById(conv.missionId)!;
  const state = readState(conv);
  const stepIndex = conv.missionStep;
  const step = m.steps[stepIndex];
  const later = m.steps.slice(stepIndex + 1).filter((s) => !state.filled.includes(s.slot));

  const recent = await prisma.message.findMany({ where: { conversationId: conv.id }, orderBy: { createdAt: "desc" }, take: 8 });
  const transcript = recent
    .reverse()
    .map((x) => (x.role === "USER" ? `Learner: ${x.text}` : `Sakura: ${x.text}`))
    .join("\n");

  const register = conv.pattern ? settings.register : "polite";
  const ifAccepted = nextOpenStep(m, stepIndex + 1, [...state.filled, step.slot]);
  const judged = await judgeMissionAnswer({
    mission: m,
    step,
    later,
    nextLine: ifAccepted >= m.steps.length ? m.closing.ja : m.steps[ifAccepted].ask.ja,
    transcript,
    answer: input.text,
    level: conv.level,
    register,
    pattern: conv.pattern ? { title: conv.pattern.title, meaning: conv.pattern.meaning } : null,
  });

  const attempt = state.tries + 1;
  const accepted = judged.met;
  const assisted = !accepted && attempt >= MAX_TRIES;
  const alsoFilled = accepted ? judged.alsoAnswered.filter((slot) => later.some((s) => s.slot === slot)) : [];

  let filled = state.filled;
  let nextStep = stepIndex;
  let tries = attempt;
  let ja = judged.reaction;
  let en = judged.reactionEnglish;
  let tip = judged.tip;
  if (accepted || assisted) {
    filled = [...filled, step.slot, ...alsoFilled];
    nextStep = nextOpenStep(m, stepIndex + 1, filled);
    tries = 0;
    if (assisted) {
      ja = `大丈夫ですよ。「${step.example.ja}」と言えばいいですよ。`;
      en = `That's OK. You can say "${step.example.ja}" (${step.example.en}).`;
      tip = `Model answer: ${step.example.ja} — ${step.example.en}`;
    }
  }
  const finished = nextStep >= m.steps.length;
  if (accepted || assisted) {
    const next = finished ? m.closing : m.steps[nextStep].ask;
    // When the scripted line already responds to the learner ("はい、どうぞ", "駅ですね…"), the reaction would repeat it
    if (accepted && respondsAlready(next.ja)) {
      ja = "";
      en = "";
    }
    ja = `${ja} ${next.ja}`.trim();
    en = `${en} ${next.en}`.trim();
  }

  const reply = await tutorReply(ja, en, {
    expression: assisted ? "relaxed" : judged.expression,
    tip,
    correction: judged.correction,
    vocab: judged.vocab,
  });

  const updated = await prisma.$transaction(async (tx) => {
    const msg = await tx.message.create({ data: { conversationId: conv.id, role: "TUTOR", text: reply.japanese, reply: reply as unknown as Prisma.InputJsonValue } });
    await tx.missionTurn.create({
      data: {
        conversationId: conv.id,
        userId: conv.userId,
        missionId: m.id,
        stepIndex,
        slot: step.slot,
        text: input.text,
        accepted,
        assisted,
        alsoFilled,
        hintLevel: input.hintLevel,
        responseMs: input.responseMs,
        spoken: input.spoken ?? null,
        attempt,
        level: conv.level,
        register: conv.pattern ? register : null,
        corrected: judged.correction.corrected || null,
      },
    });
    const c = await tx.conversation.update({
      where: { id: conv.id },
      data: { missionStep: Math.min(nextStep, m.steps.length - 1), missionState: { filled, tries }, completedAt: finished ? new Date() : null },
    });
    return { msg, conversation: c };
  });
  return { message: updated.msg, mission: await missionDTO(updated.conversation, !accepted && !assisted) };
}
