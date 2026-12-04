import { connection } from "next/server";
import { createHash } from "node:crypto";
import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { openTask } from "@/lib/studyPlan";
import { TEST_PHASE, conditionOfSet, testSets } from "@/lib/studySchedule";
import { STUDY_TESTS, type TestItem } from "@/data/studyTests";
import { transcribeJapanese } from "@/lib/stt";
import { matchSpeech } from "@/lib/match";

const MAX_BYTES = 5 * 1024 * 1024;

/** Stable shuffle per participant and test, so a reload keeps the order */
function shuffled<T>(items: T[], seed: string): T[] {
  let h = parseInt(createHash("sha256").update(seed).digest("hex").slice(0, 8), 16);
  const rand = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** What the browser may see: no expected answer, no correct option */
const publicItem = (i: TestItem) =>
  i.kind === "speak" ? { id: i.id, kind: i.kind, situation: i.situation, pieces: i.pieces } : { id: i.id, kind: i.kind, audio: i.audio, options: i.options };

/** GET ?day=&key= — the test's items in this participant's order, and which are answered already */
export async function GET(req: Request) {
  await connection();
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const url = new URL(req.url);
  const day = Number(url.searchParams.get("day"));
  const key = url.searchParams.get("key") ?? "";
  if (!TEST_PHASE[key]) return Response.json({ error: "Unknown test." }, { status: 400 });
  const t = await openTask(userId, day, key);
  if ("error" in t) return Response.json(t, { status: 400 });
  const sets = testSets(t.group, day, key);
  const items = shuffled(sets.flatMap((s) => STUDY_TESTS[s]), `${userId}:${key}:${day}`);
  const answered = await prisma.studyTestAnswer.findMany({ where: { userId, phase: TEST_PHASE[key], itemId: { in: items.map((i) => i.id) } }, select: { itemId: true } });
  return Response.json({ items: items.map(publicItem), answered: answered.map((a) => a.itemId) });
}

/** POST (form): day, key, itemId and either audio (speak), choice (listen) or skipped=1. Answering again replaces. */
export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const form = await req.formData().catch(() => null);
  if (!form) return Response.json({ error: "Bad request." }, { status: 400 });
  const day = Number(form.get("day"));
  const key = String(form.get("key") ?? "");
  const itemId = String(form.get("itemId") ?? "");
  const phase = TEST_PHASE[key];
  if (!phase) return Response.json({ error: "Unknown test." }, { status: 400 });
  const t = await openTask(userId, day, key);
  if ("error" in t) return Response.json(t, { status: 400 });
  const sets = testSets(t.group, day, key);
  const set = sets.find((s) => STUDY_TESTS[s].some((i) => i.id === itemId));
  const item = set ? STUDY_TESTS[set].find((i) => i.id === itemId)! : null;
  if (!item || !set) return Response.json({ error: "Unknown item." }, { status: 400 });
  const condition = phase === "delayed" ? conditionOfSet(t.group, set) : t.condition;
  const base = { userId, day, phase, set, itemId, kind: item.kind, condition };

  let data: Record<string, unknown>;
  if (form.get("skipped") === "1") {
    data = { ...base, skipped: true, transcript: null, match: null, audio: null, audioMime: null, choice: null, correct: null };
  } else if (item.kind === "listen") {
    const choice = Number(form.get("choice"));
    if (!Number.isInteger(choice) || choice < 0 || choice >= item.options.length) return Response.json({ error: "Please choose an answer." }, { status: 400 });
    data = { ...base, skipped: false, choice, correct: choice === item.answer };
  } else {
    const file = form.get("audio");
    if (!(file instanceof File) || !file.size) return Response.json({ error: "No recording." }, { status: 400 });
    if (file.size > MAX_BYTES) return Response.json({ error: "Recording too long." }, { status: 413 });
    const audio = Buffer.from(await file.arrayBuffer());
    const mime = file.type || "audio/webm";
    // Automatic second measure for the raters: what the recogniser heard and its kana similarity to the expected answer.
    // No hint is given (it would inflate the score), and nothing is shown to the participant (tests give no feedback).
    let transcript = "";
    try {
      transcript = await transcribeJapanese(audio, mime);
    } catch (e) {
      console.error("[study test] transcription failed, recording kept:", e);
    }
    const match = transcript ? (await matchSpeech(item.expected, transcript)).score : null;
    data = { ...base, skipped: false, transcript, match, audio, audioMime: mime };
  }
  await prisma.studyTestAnswer.upsert({
    where: { userId_phase_itemId: { userId, phase, itemId } },
    create: data as never,
    update: data as never,
  });
  // Same shape as /api/stt so the voice hook can be reused; the text is deliberately empty (no feedback)
  return Response.json({ ok: true, text: "", kana: "", romaji: "", match: null });
}
