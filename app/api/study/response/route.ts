import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { openTask } from "@/lib/studyPlan";
import { QUESTIONNAIRES, type Question } from "@/data/studyQuestionnaires";

function valid(q: Question, v: unknown): boolean {
  switch (q.type) {
    case "scale":
      return Number.isInteger(v) && (v as number) >= 1 && (v as number) <= q.labels.length;
    case "choice":
      return typeof v === "string" && q.options.includes(v);
    case "number":
      return Number.isInteger(v) && (v as number) >= q.min && (v as number) <= q.max;
    case "open":
      return v === undefined || (typeof v === "string" && v.length <= 1000);
  }
}

/** POST { day, key: "background" | "apir" | "survey", answers: { questionId: value } } or { day, key: "tutorial", answers: { mic } } */
export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const body = (await req.json().catch(() => ({}))) as { day?: number; key?: string; answers?: Record<string, unknown> };
  // Day-1 tutorial finished: record whether the microphone check worked
  if (body.key === "tutorial" && Number.isInteger(body.day)) {
    const t = await openTask(userId, body.day!, "tutorial");
    if ("error" in t) return Response.json(t, { status: 400 });
    const mic = ["ok", "tried", "skipped"].includes(String(body.answers?.mic)) ? String(body.answers!.mic) : "skipped";
    await prisma.studyResponse.upsert({
      where: { userId_kind_day: { userId, kind: "tutorial", day: body.day! } },
      create: { userId, kind: "tutorial", day: body.day!, condition: t.condition, answers: { mic } },
      update: { answers: { mic } },
    });
    return Response.json({ ok: true });
  }
  const kind = body.key as keyof typeof QUESTIONNAIRES;
  const qn = QUESTIONNAIRES[kind];
  if (!qn || !Number.isInteger(body.day)) return Response.json({ error: "Unknown questionnaire." }, { status: 400 });
  const t = await openTask(userId, body.day!, kind);
  if ("error" in t) return Response.json(t, { status: 400 });
  const answers = body.answers ?? {};
  const missing = qn.questions.filter((q) => !valid(q, answers[q.id]));
  if (missing.length) return Response.json({ error: "Please answer every question.", missing: missing.map((q) => q.id) }, { status: 400 });
  const clean = Object.fromEntries(qn.questions.map((q) => [q.id, answers[q.id] ?? null]));
  await prisma.studyResponse.upsert({
    where: { userId_kind_day: { userId, kind, day: body.day! } },
    create: { userId, kind, day: body.day!, condition: t.condition, answers: clean },
    update: { answers: clean, condition: t.condition },
  });
  return Response.json({ ok: true });
}
