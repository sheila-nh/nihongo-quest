"use client";

import { useEffect, useMemo, useState } from "react";
import type { AppApi } from "./useApp";
import type { PatternSummary } from "@/lib/phraseTypes";
import { LEARNED_AT, LEVEL_NAMES } from "@/lib/phraseTypes";
import type { MissionProgressDTO } from "@/lib/missionTypes";
import type { ProfileDTO } from "@/lib/profileTypes";
import type { ScenarioId } from "@/lib/types";
import { Kana } from "./MixedText";
import { Stars } from "./MissionPanel";

/**
 * Landing page after login (also behind the logo): what to do next and a road map of progress.
 * The road map only suggests; every pattern and topic stays open. "Next up" walks the Yasashii patterns in order:
 * learn a pattern, then practise it in a conversation, then the next pattern; topics come next to it.
 */

/** The roleplay topics, in the order learners usually meet them */
const TOPICS: { id: ScenarioId; label: string; emoji: string }[] = [
  { id: "self-intro", label: "Self-introduction", emoji: "🙇" },
  { id: "konbini", label: "Convenience store", emoji: "🏪" },
  { id: "restaurant", label: "Ramen shop", emoji: "🍜" },
  { id: "directions", label: "Asking directions", emoji: "🗺️" },
  { id: "weekend", label: "Weekend plans", emoji: "🎌" },
];

type Step = { kind: "learn"; pattern: PatternSummary } | { kind: "practise"; pattern: PatternSummary } | { kind: "topic"; topic: (typeof TOPICS)[number] };

export default function HomeView({ api }: { api: AppApi }) {
  const [patterns, setPatterns] = useState<PatternSummary[] | null>(null);
  const [stars, setStars] = useState<MissionProgressDTO>({});
  const [streak, setStreak] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [openLevel, setOpenLevel] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/phrases").then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Error ${r.status}`)))),
      fetch("/api/missions/progress").then((r) => r.json()).catch(() => ({})),
      fetch("/api/profile").then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ])
      .then(([list, prog, profile]: [PatternSummary[], { progress?: MissionProgressDTO }, ProfileDTO | null]) => {
        setPatterns(list);
        setStars(prog.progress ?? {});
        setStreak(profile?.stats.currentStreak ?? 0);
      })
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  const learned = (p: PatternSummary) => p.correct >= LEARNED_AT;
  const practised = (p: PatternSummary) => (stars[`pattern:${p.slug}`]?.done ?? 0) > 0;

  // Fewest stars first: the topic to suggest next to the pattern path
  const nextTopic = useMemo(
    () => [...TOPICS].sort((a, b) => (stars[a.id]?.done ?? 0) / (stars[a.id]?.total || 5) - (stars[b.id]?.done ?? 0) / (stars[b.id]?.total || 5))[0],
    [stars],
  );

  const next: Step | null = useMemo(() => {
    if (!patterns) return null;
    for (const p of patterns) {
      if (!learned(p)) return { kind: "learn", pattern: p };
      if (!practised(p)) return { kind: "practise", pattern: p };
    }
    return { kind: "topic", topic: nextTopic };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- derived from patterns and stars
  }, [patterns, stars, nextTopic]);

  const levels = useMemo(() => {
    if (!patterns) return [];
    const nums = [...new Set(patterns.map((p) => p.level))].sort((a, b) => a - b);
    return nums.map((level) => {
      const inLevel = patterns.filter((p) => p.level === level);
      return { level, name: LEVEL_NAMES[level]?.name ?? `Level ${level}`, patterns: inLevel, complete: inLevel.filter((p) => learned(p) && practised(p)).length };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- derived from patterns and stars
  }, [patterns, stars]);

  const currentLevel = next && next.kind !== "topic" ? next.pattern.level : null;
  const shownLevel = openLevel ?? currentLevel;

  // Sakura greets the learner and points at the next step
  useEffect(() => {
    if (!next) return;
    api.setMood("happy");
    api.gesture("wave");
    api.say(
      next.kind === "learn"
        ? `おかえり！ Next: ${next.pattern.alias || next.pattern.title} 🌱`
        : next.kind === "practise"
          ? `おかえり！ Let's use ${next.pattern.title} in a conversation 💬`
          : `おかえり！ Every pattern done — すごい！ Try a ${next.topic.label.toLowerCase()} scenario ✨`,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- greet once the data is in
  }, [next?.kind, next && next.kind !== "topic" ? next.pattern.slug : null]);

  const go = (s: Step) => (s.kind === "learn" ? api.openPattern(s.pattern.slug) : s.kind === "practise" ? api.practisePattern(s.pattern.slug) : api.startTopic(s.topic.id));

  if (error) return <p className="p-5 text-sm text-red-600">Couldn&apos;t load your progress: {error}</p>;
  if (!patterns || !next) return <p className="p-5 text-sm text-[var(--muted)]">Loading your road map…</p>;

  const totalComplete = patterns.filter((p) => learned(p) && practised(p)).length;
  const topicStars = TOPICS.reduce((n, t) => n + (stars[t.id]?.done ?? 0), 0);
  const topicTotal = TOPICS.reduce((n, t) => n + (stars[t.id]?.total ?? 5), 0);
  const title = (p: PatternSummary) => (
    <span className="inline-flex flex-col items-start leading-tight">
      {api.settings.scriptMode !== "romaji" && (
        <span className={`jp font-bold ${api.settings.showKanji ? "leading-[2]" : ""}`}>
          <Kana ruby={p.titleRendered.ruby} settings={api.settings} />
        </span>
      )}
      {api.settings.scriptMode !== "kana" && <i className="text-xs text-[var(--muted)]">{p.titleRendered.romaji}</i>}
    </span>
  );

  return (
    <div className="scroll-soft min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-5">
      {/* Summary */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <h2 className="mr-auto text-lg font-extrabold">
          おかえり{api.user?.name ? `、${api.user.name}さん` : ""}！ <span className="text-sm font-semibold text-[var(--muted)]">Welcome back</span>
        </h2>
        <span className="chip" title="Days in a row with practice">🔥 {streak} day{streak === 1 ? "" : "s"}</span>
        <span className="chip" title="Patterns with both steps done: learned with the drills and used in a conversation">🌸 {totalComplete}/{patterns.length} patterns complete</span>
        <span className="chip" title="Conversation scenarios completed">⭐ {topicStars}/{topicTotal} scenarios</span>
      </div>

      {/* Next up */}
      <section className="mt-3 rounded-3xl border-[1.5px] border-[var(--pink)] bg-gradient-to-br from-[#fff0f5] to-white p-4 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">Next up</p>
        {next.kind === "topic" ? (
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <span className="text-3xl">{next.topic.emoji}</span>
            <div className="mr-auto">
              <p className="font-bold">{next.topic.label}</p>
              <p className="text-xs text-[var(--muted)]">Every pattern learned and practised. Keep going with real-life scenarios!</p>
            </div>
            <button onClick={() => go(next)} className="btn-primary btn-pink">▶ Start a scenario</button>
          </div>
        ) : (
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <span className="text-3xl">{next.kind === "learn" ? "🌱" : "💬"}</span>
            <div className="mr-auto min-w-0">
              {title(next.pattern)}
              <p className="text-xs text-[var(--muted)]">
                {next.kind === "learn"
                  ? `${next.pattern.alias || next.pattern.meaning} · Level ${next.pattern.level} · ${
                      next.pattern.correct ? `${Math.min(next.pattern.correct, LEARNED_AT)} of ${LEARNED_AT} correct answers so far` : `${LEARNED_AT} correct answers in the drills to finish`
                    }`
                  : `Learned! Now use it in a short roleplay with Sakura.`}
              </p>
            </div>
            <button onClick={() => go(next)} className="btn-primary btn-pink">
              {next.kind === "learn" ? (next.pattern.attempts ? "▶ Continue" : "▶ Start lesson") : "💬 Practise in a conversation"}
            </button>
          </div>
        )}
        {next.kind !== "topic" && (
          <button onClick={() => api.startTopic(nextTopic.id)} className="mt-3 text-xs font-semibold text-[var(--muted)] hover:text-[var(--accent)]">
            …or try a conversation: {nextTopic.emoji} {nextTopic.label} <Stars {...(stars[nextTopic.id] ?? { done: 0, total: 5 })} className="text-[var(--accent)]" />
          </button>
        )}
      </section>

      {/* Road map: Yasashii levels as stops on one path */}
      <h3 className="mt-5 text-sm font-extrabold">🗺️ Your road map</h3>
      <ol className="relative mt-2 space-y-2 pl-2">
        <span aria-hidden className="absolute bottom-3 left-[22px] top-3 w-[3px] rounded-full bg-[var(--line)]" />
        {levels.map((lv) => {
          const done = lv.complete === lv.patterns.length;
          const current = lv.level === currentLevel;
          const open = lv.level === shownLevel;
          return (
            <li key={lv.level} className="relative">
              <button
                onClick={() => setOpenLevel(open ? -1 : lv.level)}
                className={`flex w-full items-center gap-3 rounded-2xl px-2 py-1.5 text-left transition hover:bg-[var(--line)]/30 ${current ? "bg-[#fff0f5]" : ""}`}
              >
                <span
                  className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-sm font-bold ${
                    done ? "border-[var(--accent)] bg-[var(--accent)] text-white" : current ? "border-[var(--pink)] bg-white" : "border-[var(--line)] bg-white text-[var(--muted)]"
                  }`}
                >
                  {done ? "✓" : current ? "📍" : lv.level}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm ${current ? "font-extrabold" : "font-semibold"}`}>
                    Level {lv.level} · {lv.name}
                  </span>
                  <span className="mt-0.5 block h-1.5 w-full max-w-[220px] overflow-hidden rounded-full bg-[var(--line)]">
                    <span className="block h-full rounded-full bg-[var(--accent)]" style={{ width: `${(lv.complete / lv.patterns.length) * 100}%` }} />
                  </span>
                </span>
                <span className="whitespace-nowrap text-xs text-[var(--muted)]">
                  {lv.complete} of {lv.patterns.length} complete
                </span>
              </button>
              {open && (
                <ul className="ml-12 mt-1 space-y-1.5 pb-1">
                  {lv.patterns.map((p) => {
                    const isNext = next.kind !== "topic" && next.pattern.slug === p.slug;
                    const learnDone = learned(p);
                    const talkDone = practised(p);
                    const step = (label: string, done: boolean, upNext: boolean, onClick: () => void, title: string) => (
                      <button
                        onClick={onClick}
                        title={title}
                        className={`whitespace-nowrap rounded-full border-[1.5px] px-2.5 py-0.5 text-xs font-semibold transition hover:-translate-y-0.5 ${
                          done
                            ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                            : upNext
                              ? "border-[var(--pink)] bg-white text-[var(--accent)] shadow-[0_0_0_3px_rgb(247_168_196/0.35)]"
                              : "border-[var(--line)] bg-white text-[var(--muted)]"
                        }`}
                      >
                        {label}
                        {done ? " ✓" : ""}
                      </button>
                    );
                    return (
                      <li key={p.slug} className={`flex flex-wrap items-center gap-2 rounded-2xl px-2 py-1 ${isNext ? "bg-[#fff0f5]" : ""}`}>
                        <span className="jp mr-auto min-w-[8rem] text-sm">{api.settings.scriptMode === "romaji" ? p.titleRendered.romaji : p.title}</span>
                        {step(
                          // Numbers only while in progress, and as correct answers ("5/5" alone read like five lessons)
                          learnDone || !p.correct ? "📖 Learn" : `📖 Learn · ${Math.min(p.correct, LEARNED_AT)}/${LEARNED_AT} correct`,
                          learnDone,
                          isNext && next.kind === "learn",
                          () => api.openPattern(p.slug),
                          `Open the lesson and drills (${LEARNED_AT} correct answers to finish this step)`,
                        )}
                        {step("💬 Talk", talkDone, isNext && next.kind === "practise", () => api.practisePattern(p.slug), "Practise this pattern in a conversation")}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-1 pl-2 text-[11px] text-[var(--muted)]">Each pattern has two steps: 📖 Learn it with the drills, then 💬 Talk with Sakura using it. Tap a level to see its patterns.</p>

      {/* Conversation topics */}
      <p className="mt-5 text-sm font-semibold text-[var(--accent)]">Ready to talk directly with Sakura?</p>
      <h3 className="mt-0.5 text-sm font-extrabold">💬 Conversation topics</h3>
      <div className="mt-2 grid grid-cols-1 gap-2 pb-2 sm:grid-cols-2 xl:grid-cols-3">
        {TOPICS.map((t) => (
          <button key={t.id} onClick={() => api.startTopic(t.id)} className="card flex items-center gap-2 !rounded-2xl px-3 py-2 text-left transition hover:-translate-y-0.5">
            <span className="text-2xl">{t.emoji}</span>
            <span className="min-w-0 flex-1 text-sm font-semibold">{t.label}</span>
            <Stars {...(stars[t.id] ?? { done: 0, total: 5 })} className="text-sm text-[var(--accent)]" />
          </button>
        ))}
      </div>
    </div>
  );
}
