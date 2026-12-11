"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AppApi } from "./useApp";
import type { DayDTO, StudyPlanDTO, TaskDTO } from "@/lib/studyPlan";
import { QuestionnaireForm, TestRunner, TutorialRunner, WardrobePreview } from "./StudyTasks";
import { QUESTIONNAIRES } from "@/data/studyQuestionnaires";

type OpenTask = { day: number; key: string; kind: TaskDTO["kind"] };

/**
 * The participant's five-day plan (replaces Home during the study): one short session a day, in order. Each day lists
 * its tasks; "Learn" = the pattern's lesson and one drill round of ten, then its conversation scenario. A finished
 * lesson's title opens it again for extra practice (lessons only; tests and questionnaires are answered once).
 * The condition (embodied or still Sakura) is never shown to the participant.
 */
export default function StudyPlanView({ api, onPlan }: { api: AppApi; onPlan: (plan: StudyPlanDTO | null) => void }) {
  const [plan, setPlan] = useState<StudyPlanDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [task, setTask] = useState<OpenTask | null>(null);
  const onPlanRef = useRef(onPlan);
  const greeted = useRef(false);
  /** The current day's card is centred once per visit to the plan (on day 4 it was below the fold) */
  const centred = useRef(false);
  const listRef = useRef<HTMLOListElement>(null);
  const sayRef = useRef(api.say);
  useEffect(() => {
    onPlanRef.current = onPlan;
  });

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/study/plan");
      const d = (await r.json()) as { plan: StudyPlanDTO | null };
      setPlan(d.plan);
      onPlanRef.current(d.plan);
      if (d.plan?.active && !greeted.current) {
        greeted.current = true;
        sayRef.current("こんにちは！ Your study plan for today is ready 🌸");
      }
    } catch {
      setError("The plan couldn't be loaded. Please try again.");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads the plan once on mount
    void load();
  }, [load]);

  useEffect(() => {
    if (!plan || task) {
      centred.current = false; // a task view replaced the list: centre again when the list comes back
      return;
    }
    if (centred.current) return;
    centred.current = true;
    const el = listRef.current?.querySelector("[data-current]");
    // Centre it; a started day with all its tasks can be taller than the list area, then its header goes to the top
    const box = listRef.current?.closest(".overflow-y-auto");
    if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: box && el.clientHeight > box.clientHeight * 0.8 ? "start" : "center" }), 80);
  }, [plan, task]);

  const start = async (day: number) => {
    setBusy(true);
    setError(null);
    const r = await fetch("/api/study/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ day }) });
    const d = (await r.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!r.ok) setError(d.error ?? "Something went wrong.");
    await load();
  };

  if (!plan) {
    return <div className="flex flex-1 items-center justify-center text-[var(--muted)]">{error ?? "読み込み中…"}</div>;
  }
  if (task) {
    const back = () => {
      setTask(null);
      void load();
    };
    return (
      // Own key: otherwise React reuses the plan's scroll box and the task opened at the plan's scroll position (question 7)
      <div key={`task-${task.day}-${task.key}`} className="scroll-soft min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-5">
        <button onClick={back} className="btn mb-3">
          ← Study plan
        </button>
        {task.kind === "tutorial" ? (
          <TutorialRunner api={api} day={task.day} firstCondition={plan.days[0].condition} onDone={back} />
        ) : task.kind === "test" ? (
          <TestRunner api={api} day={task.day} taskKey={task.key} onDone={back} />
        ) : task.kind === "background" || task.kind === "check" || task.kind === "apir" || task.kind === "survey" ? (
          <div className="space-y-3">
            {task.kind === "survey" && <WardrobePreview />}
            <QuestionnaireForm qn={QUESTIONNAIRES[task.kind]} day={task.day} onDone={back} />
          </div>
        ) : null}
      </div>
    );
  }
  const doneCount = plan.days.filter((d) => d.status === "done").length;
  const current = plan.days.find((d) => d.status === "started" || d.status === "open") ?? null;

  return (
    <div key="plan" className="scroll-soft min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-lg font-extrabold">
          {api.user?.name ? `${api.user.name}さん、` : ""}がんばろう！ <span className="text-sm font-semibold text-[var(--muted)]">Your 5-day plan</span>
        </h2>
        <span className="chip">🌸 {doneCount}/{plan.days.length} days</span>
      </div>
      <p className="mt-1 text-sm text-[var(--muted)]">One short session a day, about 10–20 minutes. Take your time: mistakes are part of learning.</p>
      <p className="mt-1 text-sm font-semibold text-[var(--accent)]">📅 Please finish all {plan.days.length} days by {new Date(`${plan.end}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}.</p>
      {error && <p className="mt-2 rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <ol ref={listRef} className="mt-3 space-y-2">
        {plan.days.map((d) => (
          <DayCard key={d.day} d={d} current={current?.day === d.day} busy={busy} onStart={() => void start(d.day)} onTask={(t) => setTask({ day: d.day, key: t.key, kind: t.kind })} api={api} />
        ))}
      </ol>
    </div>
  );
}

function DayCard({ d, current, busy, onStart, onTask, api }: { d: DayDTO; current: boolean; busy: boolean; onStart: () => void; onTask: (t: TaskDTO) => void; api: AppApi }) {
  const label = d.final ? `Day ${d.day} · Final check` : `Day ${d.day}`;
  const startable = d.tasks.some((t) => !t.soon);
  const badge =
    d.status === "done" ? "✓" : d.status === "tomorrow" ? "🌙" : d.status === "locked" ? "🔒" : d.day;
  return (
    <li data-current={current || undefined} className={`rounded-3xl border-[1.5px] p-3 sm:p-4 ${current ? "border-[var(--pink)] bg-gradient-to-br from-[#fff0f5] to-white shadow-sm" : "border-[var(--line)] bg-white/70"}`}>
      <div className="flex items-center gap-3">
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 text-sm font-bold ${
            d.status === "done" ? "border-[var(--accent)] bg-[var(--accent)] text-white" : current ? "border-[var(--pink)] bg-white" : "border-[var(--line)] bg-white text-[var(--muted)]"
          }`}
        >
          {badge}
        </span>
        <div className="mr-auto min-w-0">
          <p className="font-bold">{label}</p>
          <p className="text-xs text-[var(--muted)]">
            {d.status === "done"
              ? "Done. よくできました！"
              : d.status === "tomorrow"
                ? "Opens tomorrow"
                : d.status === "locked"
                  ? `Opens after day ${d.day - 1}`
                  : d.status === "started"
                    ? "In progress"
                    : "Ready when you are"}
          </p>
        </div>
        {d.status === "open" && (startable ? (
          <button onClick={onStart} disabled={busy} className="btn-primary btn-pink">
            ▶ Start
          </button>
        ) : (
          <span className="chip text-xs">Coming soon</span>
        ))}
      </div>
      {(d.status === "started" || d.status === "done") && (
        <ul className="mt-3 space-y-1.5">
          {d.tasks.map((t, i) => (
            <TaskRow key={t.key} n={i + 1} t={t} api={api} active={d.status === "started"} onTask={() => onTask(t)} />
          ))}
        </ul>
      )}
    </li>
  );
}

function TaskRow({ n, t, api, active, onTask }: { n: number; t: TaskDTO; api: AppApi; active: boolean; onTask: () => void }) {
  const title =
    t.kind === "learn"
      ? `Learn ${t.title ?? t.slug}`
      : t.key === "background"
        ? "About you (3 questions)"
        : t.key === "tutorial"
          ? "Meet Sakura (getting started)"
        : t.key === "pretest"
          ? "Quick check (before)"
          : t.key === "posttest"
            ? "Quick check (after)"
            : t.key === "delayed"
              ? "Final check of all phrases"
              : t.kind === "check"
                ? "One quick question"
                : t.kind === "apir"
                ? "A few questions about Sakura"
                : t.kind === "survey"
                  ? "A few questions about the app"
                  : "Short chat with the researcher";
  const canDo = active && t.available && !t.done && !t.soon;
  const need = t.drillsNeeded ?? 10;
  /** Finished lessons (also on earlier days) stay open for extra practice: tap the title */
  const reopen = t.kind === "learn" && t.done && t.slug ? () => api.openPattern(t.slug!) : null;
  const icon = t.done ? "✅" : t.soon ? "💬" : canDo ? "👉" : "⬜";
  return (
    <li className={`flex flex-wrap items-center gap-2 rounded-2xl bg-white px-3 py-2 text-sm ${!t.done && !canDo && !t.soon ? "opacity-60" : ""}`}>
      <span>{icon}</span>
      <span className="mr-auto min-w-0">
        <span className="font-semibold">
          {n}.{" "}
          {reopen ? (
            <button onClick={reopen} className="jp text-left font-semibold text-[var(--accent)] underline decoration-dotted underline-offset-2" title="Open this lesson again">
              {title}
            </button>
          ) : (
            <span className={t.kind === "learn" ? "jp" : ""}>{title}</span>
          )}
        </span>
        {reopen && <span className="block text-xs text-[var(--muted)]">Tap the title to practise it again</span>}
        {t.kind === "learn" && !t.done && (
          <span className="block text-xs text-[var(--muted)]">
            Lesson and questions {t.drills ?? 0}/{need} · Conversation {t.scenarioDone ? "✓" : "—"}
          </span>
        )}
        {t.kind === "test" && !t.done && (t.answered ?? 0) > 0 && (
          <span className="block text-xs text-[var(--muted)]">
            {t.answered}/{t.total} answered
          </span>
        )}
        {t.soon && <span className="block text-xs text-[var(--muted)]">The researcher will email you to arrange it (about 10 minutes).</span>}
      </span>
      {canDo &&
        (t.kind === "learn" && t.slug ? (
          (t.drills ?? 0) >= need && !t.scenarioDone ? (
            <button onClick={() => api.practisePattern(t.slug!)} className="btn btn-pink">
              💬 Conversation
            </button>
          ) : (
            <button onClick={() => api.openPattern(t.slug!)} className="btn">
              📖 Open
            </button>
          )
        ) : (
          <button onClick={onTask} className="btn btn-pink">
            {t.kind === "test" ? ((t.answered ?? 0) > 0 ? "Continue" : "▶ Start") : t.kind === "tutorial" ? "▶ Start" : "▶ Answer"}
          </button>
        ))}
    </li>
  );
}
