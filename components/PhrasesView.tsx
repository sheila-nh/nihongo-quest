"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { buildLesson, splitLang, type LessonSection, type LessonStep } from "@/lib/lesson";
import { createPortal } from "react-dom";
import SpeakButton from "./SpeakButton";
import MicButton from "./MicButton";
import { transcriptFor, useVoiceInput, type VoiceResult } from "./useVoiceInput";
import type { MatchResult } from "@/lib/match";
import JpText from "./JpText";
import Formula from "./Formula";
import MixedText from "./MixedText";
import Confetti from "./Confetti";
import { isPhone } from "@/lib/device";
import { Seg } from "./AppShell";
import type { AppApi } from "./useApp";
import { LEARNED_AT, LEVEL_NAMES, SLOT_LABELS, type CheckDTO, type DrillDTO, type Kotoba, type PatternDetail, type PatternSummary, type Rendered } from "@/lib/phraseTypes";

/** Plain-text title for the <select> (options can't hold furigana): "〜をください (~o kudasai)" */
const titleText = (p: PatternSummary, s: { scriptMode: string }) =>
  s.scriptMode === "romaji" ? p.titleRendered.romaji : s.scriptMode === "kana" ? p.title : `${p.title} (${p.titleRendered.romaji})`;

export default function PhrasesView({ api, initialSlug, onOpened }: { api: AppApi; initialSlug?: string | null; onOpened?: () => void }) {
  const [list, setList] = useState<PatternSummary[] | null>(null);
  // Opened from the home road map: start on that pattern's page
  const [slug, setSlug] = useState<string | null>(initialSlug ?? null);
  useEffect(() => {
    if (initialSlug) onOpened?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per mount
  }, []);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Refresh the list (and progress) whenever we come back to it; also load it once when a pattern was opened
    // directly (from the home road map), for the "Next pattern" button
    if (slug && list) return;
    fetch("/api/phrases")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Error ${r.status}`))))
      .then(setList)
      .catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refetch when leaving a pattern, not when the list itself changes
  }, [slug]);

  /** Keep the picker's ⭐ marks current while drilling */
  const onProgress = (s: string, correct: number) => setList((l) => l?.map((p) => (p.slug === s ? { ...p, correct } : p)) ?? l);

  const levels = [...new Set((list ?? []).map((p) => p.level))];
  const learned = (list ?? []).filter((p) => p.correct >= LEARNED_AT).length;

  // During the study the pattern dropdown is hidden: the five-day plan is the only way in
  const toolbar = list && !api.studyActive && (
    <>
      <label className="card flex h-10 min-w-0 flex-1 basis-0 items-center gap-1 !rounded-xl pl-3 pr-1 text-sm sm:h-12 sm:flex-none sm:basis-auto sm:text-base">
        <span className="hidden text-[var(--muted)] sm:inline">Pattern:</span>
        <select
          value={slug ?? ""}
          onChange={(e) => setSlug(e.target.value || null)}
          className="min-w-0 flex-1 cursor-pointer bg-transparent py-1 pr-1 font-bold outline-none sm:max-w-[22rem]"
        >
          <option value="">{isPhone() ? `📚 All ⭐${learned}/${list.length}` : `📚 All patterns · ⭐ ${learned}/${list.length}`}</option>
          {levels.map((lv) => (
            <optgroup key={lv} label={`Level ${lv} · ${LEVEL_NAMES[lv]?.name ?? ""}`}>
              {list
                .filter((p) => p.level === lv)
                .map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.correct >= LEARNED_AT ? "⭐ " : ""}
                    {p.alias || p.meaning} — {titleText(p, api.settings)}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      {/* Register: buttons from sm up, a small dropdown on phones (one toolbar row with the mode icons); fixed to polite in the study */}
      {!api.studyActive && (
        <>
          <div className="hidden sm:block">
            <Seg
              value={api.settings.register}
              onChange={(v) => api.setSetting("register", v)}
              options={[
                ["polite", "Polite"],
                ["casual", "Casual"],
              ]}
            />
          </div>
          <label className="card flex h-10 shrink-0 items-center !rounded-xl px-2 text-sm font-bold sm:hidden" title="Polite or casual style">
            <select
              value={api.settings.register}
              onChange={(e) => api.setSetting("register", e.target.value as "polite" | "casual")}
              className="cursor-pointer bg-transparent outline-none"
            >
              <option value="polite">Polite</option>
              <option value="casual">Casual</option>
            </select>
          </label>
        </>
      )}
    </>
  );

  return (
    <>
      {api.toolbarEl && toolbar && createPortal(toolbar, api.toolbarEl)}
      {slug ? (
        <PatternView
          key={slug}
          slug={slug}
          api={api}
          onBack={() => setSlug(null)}
          onProgress={onProgress}
          next={(() => {
            const i = (list ?? []).findIndex((x) => x.slug === slug);
            const n = i >= 0 ? list![i + 1] : undefined;
            return n ? { slug: n.slug, title: n.title, onOpen: () => setSlug(n.slug) } : null;
          })()}
        />
      ) : (
        <div className="scroll-soft min-h-0 flex-1 overflow-y-auto px-4 py-5">
          <div className="mx-auto max-w-3xl space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold">
                <span className="jp text-[var(--accent)]">やさしい</span> Phrase 🧩
              </h1>
              <p className="text-sm text-[var(--muted)]">
                One pattern at a time — <b>verb form + attachment = a useful phrase</b>. Learn one pattern and you can make many sentences.
              </p>
              {list && (
                <p className="mt-1 text-xs font-semibold text-[var(--muted)]">
                  ⭐ {learned} / {list.length} patterns learned
                </p>
              )}
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            {!list && !error && <p className="text-sm text-[var(--muted)]">Loading…</p>}
            {levels.map((lv) => (
              <section key={lv}>
                <h2 className="mb-2 flex flex-wrap items-baseline gap-2">
                  <span className="rounded-full bg-[var(--sky-soft)] px-3 py-0.5 text-sm font-bold">
                    Level {lv} · {LEVEL_NAMES[lv]?.name}
                  </span>
                  <span className="jp text-xs text-[var(--muted)]">{LEVEL_NAMES[lv]?.hint}</span>
                </h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  {list!
                    .filter((p) => p.level === lv)
                    .map((p) => (
                      <button
                        key={p.slug}
                        onClick={() => setSlug(p.slug)}
                        className="flex items-center gap-3 rounded-2xl border-[1.5px] border-[var(--line)] bg-white px-4 py-3 text-left transition hover:-translate-y-px hover:border-[var(--accent)] hover:shadow-[0_3px_0_rgb(233_120_154/0.25)]"
                      >
                        <div className="min-w-0 flex-1">
                          {p.alias && <div className="truncate text-[11px] font-bold uppercase tracking-wide text-[var(--accent)]">{p.alias}</div>}
                          <div className="font-semibold">
                            <JpText {...p.titleRendered} settings={api.settings} size="sm" />
                          </div>
                          <div className="truncate text-xs text-[var(--muted)]">{p.meaning}</div>
                        </div>
                        <Progress correct={p.correct} />
                      </button>
                    ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function Progress({ correct }: { correct: number }) {
  if (correct >= LEARNED_AT) return <span title="Learned">⭐</span>;
  return (
    <span className="flex gap-0.5" title={`${correct}/${LEARNED_AT} correct`}>
      {Array.from({ length: LEARNED_AT }, (_, i) => (
        <span key={i} className={`h-2 w-2 rounded-full ${i < correct ? "bg-[var(--accent)]" : "bg-[var(--line)]"}`} />
      ))}
    </span>
  );
}

/** Show a template like "{te}ください" as  [て-form] + ください */
/** Sakura's ways of celebrating a correct answer */
const CELEBRATIONS = ["clap", "cheer", "thumbsUp", "wink"] as const;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Roughly how long a line takes to read when the voice is off */
const readingMs = (text: string) => Math.max(1400, text.length * (/[\u3040-\u9fff]/.test(text) ? 160 : 60));

/** The pattern after this one in the course order, for the "Next pattern" button */
type NextPattern = { slug: string; title: string; onOpen: () => void } | null;

function PatternView({
  slug,
  api,
  onBack,
  onProgress,
  next,
}: {
  slug: string;
  api: AppApi;
  onBack: () => void;
  onProgress: (slug: string, correct: number) => void;
  next: NextPattern;
}) {
  const { settings } = api;
  const reg = settings.register;
  const phone = isPhone();
  const [p, setP] = useState<PatternDetail | null>(null);
  /** The drill's results card is showing (the practise card below would repeat its button) */
  const [roundDone, setRoundDone] = useState(false);
  /** Kotoba: the 3 new words come first on a pattern's first visit (not during the study); then the walkthrough */
  const [kotobaIntro, setKotobaIntro] = useState(false);
  /** The previous lesson's 3 words, for a quick review at the top */
  const [review, setReview] = useState<Kotoba[] | null>(null);
  const useKotoba = !api.studyActive;
  const [error, setError] = useState<string | null>(null);
  // Lesson: sections appear one by one while Sakura explains them
  const [revealed, setRevealed] = useState(Infinity);
  const [current, setCurrent] = useState<LessonSection | null>(null);
  const [playing, setPlaying] = useState(false);
  const runRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef(api);
  useEffect(() => {
    apiRef.current = api;
  });

  const steps = useMemo(() => (p ? buildLesson(p, reg) : []), [p, reg]);

  const play = async (lesson: LessonStep[]) => {
    const run = ++runRef.current;
    const a = () => apiRef.current;
    const voice = a().settings.autoSpeak;
    const prefetch = (st?: LessonStep) => voice && st?.lines.forEach((l) => a().prefetchSpeech(l.text, l.lang));
    a().stopSpeaking();
    a().setMood("happy");
    setPlaying(true);
    setRevealed(0);
    prefetch(lesson[0]);
    for (let i = 0; i < lesson.length; i++) {
      if (run !== runRef.current) return;
      const st = lesson[i];
      setRevealed(i + 1);
      setCurrent(st.section);
      // Body language: point at the panel while explaining it, nod to open and to hand over the drill
      if (st.section === "intro") {
        a().setPose("idle");
        a().gesture("nod");
      } else if (st.section === "drill") {
        a().setPose("idle");
        a().gesture("thumbsUp");
      } else a().setPose("explaining");
      a().say(st.caption.length > 110 ? st.caption.slice(0, 108) + "…" : st.caption);
      prefetch(lesson[i + 1]);
      for (const line of st.lines) {
        if (run !== runRef.current) return;
        if (voice)
          await a().speak(line.text, {
            lang: line.lang,
            mood: "happy",
            id: "lesson",
          });
        else await sleep(readingMs(line.text));
      }
      await sleep(300);
    }
    if (run !== runRef.current) return;
    a().setPose("idle");
    setPlaying(false);
    setCurrent(null);
  };

  const skip = () => {
    runRef.current++;
    api.stopSpeaking();
    api.setPose("idle");
    setRevealed(Infinity);
    setPlaying(false);
    setCurrent(null);
    api.say("Your turn! Tap 🎤 and say the phrase (or type it) ✨");
    // Bring the whole "Your turn" card into view (it fills in after its fetch)
    setTimeout(() => scrollRef.current?.querySelector('[data-section="drill"]')?.scrollIntoView({ behavior: "smooth", block: "end" }), 700);
  };

  useEffect(() => {
    fetch(`/api/phrases/${slug}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Error ${r.status}`))))
      .then((d: PatternDetail) => {
        setP(d);
        const kotobaOn = !apiRef.current.studyActive && d.kotoba?.length > 0;
        if (kotobaOn) {
          const last = readLastKotoba(apiRef.current.user?.email);
          if (last && last.slug !== slug && last.words.length) setReview(last.words);
        }
        // First visit to a pattern: the 3 kotoba first, then Sakura walks through it. Afterwards everything shows at
        // once (▶ Explain again replays it)
        if (d.attempts === 0 && kotobaOn) setKotobaIntro(true);
        else if (d.attempts === 0) void play(buildLesson(d, apiRef.current.settings.register));
        else api.say(`「${d.title}」(${d.titleRendered.romaji}) — ${d.meaning}. Tap ▶ if you want me to explain again ✨`);
      })
      .catch((e) => setError(e.message));
    return () => {
      // eslint-disable-next-line react-hooks/exhaustive-deps -- a run counter, not a DOM ref
      runRef.current++; // stop the lesson when leaving the pattern
      apiRef.current.stopSpeaking();
      apiRef.current.setPose("idle");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once per pattern
  }, [slug]);

  // Keep the section Sakura is talking about in view
  useEffect(() => {
    if (!current) return;
    const el = scrollRef.current?.querySelector(`[data-section="${current}"]`);
    setTimeout(() => el?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
    // "Your turn": the drill card fills in after its fetch, so scroll again once it has its full height
    if (current === "drill") setTimeout(() => el?.scrollIntoView({ behavior: "smooth", block: "end" }), 700);
  }, [current]);

  if (error) return <p className="p-4 text-sm text-red-500">{error}</p>;
  if (!p) return <p className="p-4 text-sm text-[var(--muted)]">Loading…</p>;

  /** A section is visible once its lesson step has started (sections without a step show with the previous one) */
  const shown = (section: LessonSection) => {
    const i = steps.findIndex((st) => st.section === section);
    return i < 0 || i < revealed;
  };
  const focus = (section: LessonSection) => `pop transition-shadow ${current === section ? "ring-2 ring-[var(--accent)]/60 ring-offset-2" : ""}`;
  const stepNo = Math.min(revealed, steps.length);

  return (
    <div ref={scrollRef} className="scroll-soft min-h-0 flex-1 overflow-y-auto px-4 py-5">
      <div className="mx-auto max-w-3xl space-y-5">
        {phone ? (
          <>
            {/* Phones: no control row. Back is a slim link at the top left of the lesson, the level and ▶ Explain sit on
                Sakura's stage (right side; the walkthrough pill takes the Explain spot while it plays), and
                each question offers both speaking and typing */}
            {/* Back as a slim breadcrumb at the top left: where people expect it, about one line of text */}
            <button onClick={api.studyActive ? api.goHome : onBack} className="-mt-1 flex items-center gap-1 text-xs font-bold text-[var(--muted)] hover:text-[var(--accent)]">
              {api.studyActive ? "← Study plan" : "← All patterns"}
            </button>
            {api.stageTopEl &&
              createPortal(
                <span
                  className="pop rounded-full border-[1.5px] border-white/80 bg-white/90 px-2.5 py-0.5 text-xs font-bold shadow backdrop-blur"
                  title={LEVEL_NAMES[p.level]?.name}
                >
                  Level {p.level} · {LEVEL_NAMES[p.level]?.name}
                </span>,
                api.stageTopEl,
              )}
            {!playing &&
              !kotobaIntro &&
              api.stageCornerEl &&
              createPortal(
                <button onClick={() => void play(steps)} className="btn btn-pink pop h-9 shadow-md max-sm:!px-3 max-sm:text-sm" title="Sakura explains this pattern step by step">
                  ▶ Explain again
                </button>,
                api.stageCornerEl,
              )}
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={api.studyActive ? api.goHome : onBack} className="btn">
              {api.studyActive ? "← Study plan" : "← All patterns"}
            </button>
            <span className="rounded-full bg-[var(--sky-soft)] px-3 py-0.5 text-xs font-bold">
              Level {p.level} · {LEVEL_NAMES[p.level]?.name}
            </span>
            {!playing && !kotobaIntro && (
              <button onClick={() => void play(steps)} className="btn btn-pink ml-auto" title="Sakura explains this pattern step by step">
                ▶ Explain again
              </button>
            )}
          </div>
        )}

        {playing &&
          api.stageCornerEl &&
          // Walkthrough status floats on Sakura's stage (bottom-right), so it never covers the lesson
          createPortal(
            <div className="pop flex items-center gap-2 rounded-full border-[1.5px] border-white/80 bg-white/90 py-1 pl-3 pr-1 text-xs font-semibold text-[var(--muted)] shadow backdrop-blur">
              <span className="animate-pulse" title="Sakura is explaining…">
                🎓
              </span>
              <span className="flex gap-0.5" aria-label={`Sakura is explaining: step ${stepNo} of ${steps.length}`}>
                {steps.map((st, i) => (
                  <span key={st.section} className={`h-1.5 w-3 rounded-full ${i < stepNo ? "bg-[var(--accent)]" : "bg-[var(--line)]"}`} />
                ))}
              </span>
              <button onClick={skip} className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[var(--fg)] transition hover:bg-[var(--pink)]" title="Skip the explanation">
                Skip ⏭
              </button>
            </div>,
            api.stageCornerEl,
          )}

        {useKotoba && review && <KotobaReview api={api} words={review} onDone={() => setReview(null)} />}
        {useKotoba && p.kotoba?.length > 0 &&
          (kotobaIntro ? (
            <KotobaIntro
              api={api}
              words={p.kotoba}
              onDone={() => {
                setKotobaIntro(false);
                saveLastKotoba(api.user?.email, slug, p.kotoba);
                void play(buildLesson(p, api.settings.register));
              }}
            />
          ) : (
            <KotobaRow api={api} words={p.kotoba} />
          ))}
        {!kotobaIntro && (
          <>
        <section data-section="intro" className={`rounded-2xl border-[1.5px] border-[var(--line)] bg-white p-5 ${focus("intro")}`}>
          {p.alias && <div className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">{p.alias}</div>}
          <h1 className="text-3xl font-extrabold text-[var(--accent)]">
            <JpText {...p.titleRendered} settings={settings} size="lg" />
          </h1>
          <p className="mt-1 text-lg">{p.meaning}</p>
          {shown("formula") && (
            <div data-section="formula" className={`mt-3 rounded-2xl border-[1.5px] border-dashed border-[var(--pink)] bg-[var(--accent-soft)] px-4 py-3 ${focus("formula")}`}>
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">{reg} formula</div>
              <Formula template={reg === "polite" ? p.politeTemplate : p.casualTemplate} parts={p.formulaParts} settings={settings} />
            </div>
          )}
          {/* 💡 the general note, then the other register (the pink box shows the chosen one) with an example */}
          {shown("note") && (
            <div data-section="note" className={`mt-3 space-y-1.5 rounded-xl px-1 text-sm text-[var(--muted)] ${focus("note")}`}>
              {p.note && (
                <p>
                  💡 <MixedText segments={p.noteRendered} settings={settings} />
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-semibold">{reg === "polite" ? "💬 With friends (casual):" : "🙇 Polite (shops, work, people you don't know):"}</span>
                <Formula template={reg === "polite" ? p.casualTemplate : p.politeTemplate} parts={p.formulaParts} settings={settings} small />
              </div>
              {p.examples[0] && (
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span>e.g.</span>
                  <JpText {...p.examples[0].rendered[reg === "polite" ? "casual" : "polite"]} settings={settings} size="sm" />
                </div>
              )}
            </div>
          )}
        </section>

        {shown("ex0") && (
          <section className="space-y-2">
            <h2 className="flex flex-wrap items-baseline gap-2 font-bold">
              📝 Examples
              <span className="text-xs font-semibold text-[var(--muted)]">🔊 listen, then 🎤 repeat after Sakura</span>
            </h2>
            {p.examples.map((ex, i) => {
              if (!shown(`ex${i}`)) return null;
              const id = `${slug}-ex-${i}`;
              const text = reg === "polite" ? ex.polite : ex.casual;
              return (
                <div key={i} data-section={`ex${i}`} className={`flex items-start gap-3 rounded-2xl bg-[var(--bubble-tutor)] px-4 py-3 ${focus(`ex${i}`)}`}>
                  <div className="flex-1">
                    <JpText {...ex.rendered[reg]} settings={settings} />
                    {settings.english && <p className="mt-1 text-sm text-[var(--muted)]">{ex.english}</p>}
                  </div>
                  <div className="flex items-start gap-2">
                    <SpeakButton playing={api.speakingId === id} onClick={() => void api.speak(text, { id, mood: "happy" })} />
                    <ShadowExample api={api} target={text} />
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {shown("drill") && (
          <div data-section="drill" className={`space-y-5 rounded-2xl ${focus("drill")}`}>
            <Drill slug={slug} api={api} kotoba={useKotoba ? p.kotoba?.map((k) => k.item) : undefined} initialCorrect={p.correct} templates={[p.politeTemplate, p.casualTemplate]} onProgress={(c) => onProgress(slug, c)} next={next} onRoundDone={setRoundDone} />

            {/* Hidden while the round's results card shows the same button, and during the study (the card and the plan lead there) */}
            {!roundDone && !api.studyActive && (
            <section className="flex flex-col items-center gap-2 rounded-2xl border-[1.5px] border-dashed border-[var(--sky)] bg-[var(--sky-soft)]/60 p-5 text-center">
              <p className="text-sm text-[var(--muted)]">Ready to use it for real? Sakura will set up situations from daily life in Japan.</p>
              <button onClick={() => api.practisePattern(slug)} className="btn-primary btn-pink">
                💬 Practise in a conversation
              </button>
            </section>
            )}
          </div>
        )}
          </>
        )}
      </div>
    </div>
  );
}

/** The target sentence in kana with the parts the learner missed highlighted */
function Marks({ match }: { match: MatchResult }) {
  return (
    <span className="jp text-base tracking-wide">
      {match.marks.map((m, i) => (
        <span key={i} className={m.ok ? "text-emerald-700" : "rounded bg-red-100 text-red-600 underline decoration-wavy underline-offset-4"}>
          {m.text}
        </span>
      ))}
    </span>
  );
}

/** "Repeat after Sakura" on an example: scored by kana match, never required */
function ShadowExample({ api, target }: { api: AppApi; target: string }) {
  const voice = useVoiceInput(api.setPose);
  const [res, setRes] = useState<VoiceResult | null>(null);

  const go = async () => {
    api.stopSpeaking();
    setRes(null);
    const r = await voice.record({ target }); // no prompt: hinting the sentence would inflate the score
    if (!r?.match) return;
    setRes(r);
    const pct = Math.round(r.match.score * 100);
    if (r.match.score >= 0.8) {
      api.setMood("happy");
      api.gesture("thumbsUp");
      api.say(`上手！ ${pct}% match 🎉`);
      if (api.settings.autoSpeak) void api.speak("上手です！", { mood: "happy" });
    } else {
      api.setMood("relaxed");
      api.gesture("tilt");
      api.say(`${pct}% — listen once more, then try again 🌸`);
      if (api.settings.autoSpeak) void api.speak(target, { mood: "relaxed", slow: true });
    }
  };

  const pct = res?.match ? Math.round(res.match.score * 100) : null;
  return (
    <div className="flex flex-col items-end gap-1">
      <MicButton size="sm" state={voice.state} level={voice.level} onStart={() => void go()} onStop={voice.stop} title="Repeat after Sakura" />
      {voice.error && <span className="max-w-48 text-right text-[11px] text-red-500">{voice.error}</span>}
      {pct !== null && (
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${pct >= 80 ? "bg-[var(--bubble-user)] text-emerald-800" : pct >= 50 ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-700"}`}
        >
          {pct >= 80 ? `${pct}% 上手！` : `${pct}%`}
        </span>
      )}
      {res?.match && res.match.score < 1 && (
        <span className="text-right text-[11px] text-[var(--muted)]">
          <Marks match={res.match} />
        </span>
      )}
    </div>
  );
}

/** Items already shown this round, per pattern — kept for the browser session so leaving and coming back continues the round */
const seenKey = (slug: string) => `drill-seen:${slug}`;
/** Questions per drill round */
const ROUND = 10; // = LEARN_DRILLS in the study; a pattern's drill sentences come back in random order
function readSeen(slug: string): string[] {
  try {
    const v = JSON.parse(sessionStorage.getItem(seenKey(slug)) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function writeSeen(slug: string, items: string[]) {
  try {
    sessionStorage.setItem(seenKey(slug), JSON.stringify(items));
  } catch {
    /* storage unavailable: rounds just won't survive navigation */
  }
}

function Drill({
  slug,
  api,
  initialCorrect,
  templates,
  onProgress,
  next,
  onRoundDone,
  kotoba,
}: {
  slug: string;
  api: AppApi;
  /** The lesson's 3 kotoba: each round starts with them, each twice */
  kotoba?: string[];
  onRoundDone?: (done: boolean) => void;
  initialCorrect: number;
  /** Polite and casual templates: their fixed parts (をください…) help speech recognition hear the ending */
  templates: string[];
  onProgress: (correct: number) => void;
  next: NextPattern;
}) {
  const { settings } = api;
  const inputRef = useRef<HTMLInputElement>(null);
  const voice = useVoiceInput(api.setPose);
  /** Bumped to stop reading an explanation (next drill / replay) */
  const explainRun = useRef(0);
  const [drill, setDrill] = useState<DrillDTO | null>(null);
  const [answer, setAnswer] = useState("");
  // Remember which style the answer was checked in, so labels stay right if the toggle changes
  const [result, setResult] = useState<(CheckDTO & { register: "polite" | "casual"; spoken: boolean }) | null>(null);
  const [checking, setChecking] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [explaining, setExplaining] = useState(false);
  // Drills come in rounds of ROUND questions with a results card, so practice has an end point (also after "learned")
  const [round, setRound] = useState<{ expected: Rendered; text: string; correct: boolean }[]>([]);
  const [summary, setSummary] = useState(false);
  const [confetti, setConfetti] = useState(0);
  const [correct, setCorrect] = useState(initialCorrect);
  const [error, setError] = useState<string | null>(null);
  /** Every question starts with the mic; "⌨️ Type this one" switches this question to typing ("🎤 Say it instead" back) */
  const [typeThis, setTypeThis] = useState(false);
  const speakMode = !typeThis;
  /** The drill card: scrolled fully into view when a new question, the feedback, the explanation or the results appear */
  const cardRef = useRef<HTMLElement>(null);
  const shownItems = useRef(0);
  const reveal = (block: ScrollLogicalPosition) => setTimeout(() => cardRef.current?.scrollIntoView({ behavior: "smooth", block }), 80);
  useEffect(() => {
    // Not on the first question when the page opens (the lesson stays at the top); the walkthrough scrolls to it itself
    if (drill && shownItems.current++ > 0) reveal("nearest");
  }, [drill?.item]); // eslint-disable-line react-hooks/exhaustive-deps -- only when the question changes
  useEffect(() => {
    if (result || explanation || summary) reveal("end");
  }, [result, explanation, summary]);
  useEffect(() => {
    // Switching between typing and the mic changes the card's height
    if (shownItems.current > 0 && !result) reveal("nearest");
  }, [typeThis]); // eslint-disable-line react-hooks/exhaustive-deps -- only on the switch

  /** The kotoba still to come at the start of this round (each twice, shuffled, never the same word twice in a row) */
  const kotobaQueue = useRef<string[]>([]);
  const planKotoba = () => {
    if (!kotoba?.length) return [];
    const shuffle = (a: string[]) => [...a].sort(() => Math.random() - 0.5);
    const first = shuffle(kotoba);
    let second = shuffle(kotoba);
    if (second[0] === first[first.length - 1]) second = [...second.slice(1), second[0]];
    return [...first, ...second];
  };

  const load = (exclude?: string) => {
    const seen = readSeen(slug);
    const qs = new URLSearchParams();
    if (exclude) qs.set("exclude", exclude);
    const want = kotobaQueue.current.shift();
    if (want) qs.set("want", want);
    seen.forEach((i) => qs.append("seen", i));
    return fetch(`/api/phrases/${slug}/drill?${qs}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Error ${r.status}`))))
      .then((d: DrillDTO) => {
        // An item we've already seen means the server started a new round: the list restarts with it
        const base = d.item.split("|")[0];
        writeSeen(slug, seen.includes(base) ? [base] : [...seen, base]);
        setDrill(d);
        setAnswer("");
        setResult(null);
        setExplanation(null);
        setTypeThis(false);
        explainRun.current++; // stop reading an explanation from the previous drill
        voice.setError(null);
        // Focus only for the next drill (not on first load: that scrolls the page and opens the phone keyboard)
      })
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    kotobaQueue.current = planKotoba();
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- first drill once per pattern
  }, [slug]);

  const check = async (text: string, spoken: boolean) => {
    if (!drill || !text.trim() || checking) return;
    setChecking(true);
    try {
      const res = await fetch(`/api/phrases/${slug}/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item: drill.item, answer: text, spoken }),
      });
      const r: CheckDTO = await res.json();
      if (!res.ok) throw new Error((r as unknown as { error?: string }).error || `Error ${res.status}`);
      setResult({ ...r, register: api.settings.register, spoken });
      if (r.almost) {
        api.setMood("relaxed");
        api.gesture("tilt");
        api.say("So close! Was that what you said? Try once more 🌸");
        return;
      }
      setCorrect(r.correctCount);
      onProgress(r.correctCount);
      setRound((rs) => [...rs, { expected: r.rendered.expected, text: r.expected, correct: r.correct }]);
      api.refreshWardrobe(); // a badge (and a new wardrobe item) may have unlocked
      api.setMood(r.correct ? "happy" : "relaxed");
      api.gesture(r.correct ? CELEBRATIONS[Math.floor(Math.random() * CELEBRATIONS.length)] : "tilt");
      api.say(r.correct ? (r.otherRegister ? "Correct! That's the other style, also fine 👍" : "せいかい！ Great job! 🎉") : "Almost! Let's look at it together 🌸");
      // Reinforcement: Sakura says the phrase naturally
      if (api.settings.autoSpeak) void api.speak(r.expected, { mood: r.correct ? "happy" : "relaxed" });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setChecking(false);
    }
  };

  const sayIt = async () => {
    if (!drill) return;
    api.stopSpeaking();
    setResult(null);
    setExplanation(null);
    // Hint speech recognition with the given verb/noun and the formula's fixed parts (both are on screen already),
    // never the full answer. Without the ending, learner speech came back as お箸をプラス instead of お箸をください.
    const given = drill.pieces.map((pc) => pc.rendered.ruby.map((r) => r.text).join(""));
    // Only the register being practised: with both, Whisper appended the other ending (…ほうがいいです、ほうがいいよ)
    const fixed = [templates[api.settings.register === "casual" ? 1 : 0] ?? ""]
      .flatMap((t) => t.split(/\{\w+\}/))
      .map((x) => x.trim())
      .filter(Boolean);
    // Skip fragments inside another part (casual で next to polite でください): Whisper echoed such lists back
    const parts = [...new Set([...given, ...fixed])];
    const prompt = parts.filter((x) => !parts.some((o) => o !== x && o.includes(x))).join(" ");
    const r = await voice.record({ prompt });
    if (!r) return;
    setAnswer(transcriptFor(r, api.settings)); // shown in the learner's script; checked as recognised
    await check(r.text, true);
  };

  const typeInstead = () => {
    setTypeThis(true);
    setResult(null);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  /** Read Sakura's explanation aloud: English parts with the English voice, Japanese parts with Kyoko */
  const speakExplanation = async (text: string) => {
    const run = ++explainRun.current;
    const lines = splitLang(text);
    // Prefetch only one line ahead: fetching every line at once makes the first one wait longer
    if (lines[0]) api.prefetchSpeech(lines[0].text, lines[0].lang);
    for (const [i, line] of lines.entries()) {
      if (run !== explainRun.current) return;
      const next = lines[i + 1];
      if (next) api.prefetchSpeech(next.text, next.lang);
      await api.speak(line.text, {
        lang: line.lang,
        mood: "relaxed",
        id: "explain",
      });
    }
  };

  const explain = async () => {
    if (!drill) return;
    setExplaining(true);
    api.setMood("thinking"); // hand to the chin while the AI works
    try {
      const res = await fetch(`/api/phrases/${slug}/explain`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item: drill.item, answer }),
      });
      const d = await res.json();
      setExplanation(d.explanation || d.error);
      api.setMood("relaxed");
      api.gesture("nod");
      if (d.explanation) {
        api.say(d.explanation.length > 110 ? d.explanation.slice(0, 108) + "…" : d.explanation);
        if (api.settings.autoSpeak) void speakExplanation(d.explanation);
      }
    } finally {
      setExplaining(false);
    }
  };

  const final = result && !result.almost ? result : null;
  const roundDone = round.length >= ROUND;
  const roundScore = round.filter((r) => r.correct).length;
  const learnedThisRound = initialCorrect < LEARNED_AT && correct >= LEARNED_AT;

  /** After an answer: the next question, or the results card once the round is full */
  const goNext = () => {
    if (!drill) return;
    if (!roundDone) return void load(drill.item);
    api.stopSpeaking();
    setSummary(true);
    onRoundDone?.(true);
    const perfect = roundScore === ROUND;
    api.setMood("happy");
    api.gesture(perfect ? "cheer" : roundScore >= 3 ? "clap" : "nod");
    api.say(
      api.studyActive
        ? // Study: the next step is the conversation (repeating the round is optional)
          perfect
          ? `パーフェクト！ ${ROUND}/${ROUND} — now let's use it in a conversation 💬`
          : roundScore >= 3
            ? `いいね！ ${roundScore}/${ROUND}. Now let's use it in a conversation 💬`
            : `${roundScore}/${ROUND} — that's how we learn! Let's practise it in a conversation 💬`
        : perfect
          ? `パーフェクト！ ${ROUND}/${ROUND} — amazing! 🎉`
          : roundScore >= 3
            ? `いいね！ ${roundScore}/${ROUND}. One more round makes it stick ✨`
            : `${roundScore}/${ROUND} — that's how we learn! Let's try another round 🌸`,
    );
    if (perfect || learnedThisRound) setConfetti((n) => n + 1);
  };

  const anotherRound = () => {
    kotobaQueue.current = planKotoba();
    setRound([]);
    setSummary(false);
    onRoundDone?.(false);
    void load(drill?.item);
  };

  return (
    <section ref={cardRef} className="space-y-3 rounded-2xl border-[1.5px] border-[var(--line)] bg-white p-5">
      <div className="flex items-center">
        <h2 className="font-bold">{speakMode ? "🎤 Your turn" : "✍️ Your turn"}</h2>
        <span className="ml-auto flex items-center gap-3 text-xs text-[var(--muted)]">
          <span className="flex items-center gap-1" title={`Question ${Math.min(round.length + (summary ? 0 : 1), ROUND)} of ${ROUND} in this round`}>
            Round
            {Array.from({ length: ROUND }, (_, i) => (
              <span
                key={i}
                className={`h-2.5 w-2.5 rounded-full border ${
                  i < round.length ? (round[i].correct ? "border-[var(--accent)] bg-[var(--accent)]" : "border-[var(--muted)] bg-[var(--line)]") : "border-[var(--line)] bg-white"
                }`}
              />
            ))}
          </span>
          {/* "Learned" = LEARNED_AT correct answers in total (road map ⭐). Not used in the study, where it looked like a
              second round counter next to the round dots */}
          {!api.studyActive && (
            <span className="flex items-center gap-1.5" title={`${LEARNED_AT} correct answers in total = pattern learned ⭐`}>
              {correct >= LEARNED_AT ? "⭐ Learned" : `⭐ ${correct}/${LEARNED_AT} to learn`}
            </span>
          )}
        </span>
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
      {confetti > 0 && <Confetti key={confetti} />}
      {summary && (
        <div className="pop space-y-3 rounded-2xl bg-gradient-to-b from-[#fff0f5] to-white p-4 text-center">
          <p className="text-3xl">{roundScore === ROUND ? "🎉" : roundScore >= 3 ? "🌸" : "💪"}</p>
          <p className="text-lg font-extrabold text-[var(--accent)]">Round complete!</p>
          <p className="text-sm font-semibold">
            {roundScore} / {ROUND} correct
          </p>
          {learnedThisRound && !api.studyActive && <p className="text-sm font-bold text-[var(--accent)]">⭐ Pattern learned!</p>}
          <ol className="mx-auto max-w-sm space-y-1.5 text-left">
            {round.map((r, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className={r.correct ? "text-[var(--accent)]" : "text-[var(--muted)]"}>{r.correct ? "✓" : "✗"}</span>
                <JpText {...r.expected} settings={settings} size="sm" />
              </li>
            ))}
          </ol>
          {api.studyActive ? (
            // Study: one clear next step (the conversation is part of today's learn task), plus an optional extra round
            <div className="space-y-2 pt-1">
              <p className="text-sm">Next step: use it in a short conversation with Sakura (part of today&apos;s plan).</p>
              <div className="flex flex-wrap justify-center gap-2">
                <button onClick={() => api.practisePattern(slug)} className="btn-primary btn-pink">
                  💬 Practise in a conversation
                </button>
                {/* Extra rounds are voluntary practice (always offered) */}
                <button onClick={anotherRound} className="btn">
                  🔁 Repeat again
                </button>
              </div>
            </div>
          ) : (
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button onClick={anotherRound} className="btn-primary">
              🔁 Repeat again
            </button>
            <button onClick={() => api.practisePattern(slug)} className="btn-primary btn-pink">
              💬 Practise in a conversation
            </button>
            {next && !api.studyActive && (
              <button onClick={next.onOpen} className="btn">
                ▶ Next pattern: <span className="jp">{next.title}</span>
              </button>
            )}
            <button onClick={api.goHome} className="btn">
              🗺️ Road map
            </button>
          </div>
          )}
        </div>
      )}
      {drill && !summary && (
        <>
          <p className="text-lg">
            Say: <b>“{drill.cue}”</b>
          </p>
          <div className="flex flex-wrap gap-2">
            {drill.pieces.map((pc) => (
              <span key={pc.form} className="rounded-2xl border-[1.5px] border-[var(--pink)] bg-[var(--accent-soft)]/60 px-3 py-1.5">
                <JpText {...pc.rendered} settings={settings} size="sm" />
                <span className="text-xs text-[var(--muted)]">{pc.label}</span>
              </span>
            ))}
          </div>

          {speakMode ? (
            <div className="flex flex-wrap items-center gap-3">
              {final ? (
                <button onClick={goNext} className="btn-primary">
                  {roundDone ? "See results 🎉" : "Next →"}
                </button>
              ) : (
                <MicButton
                  size="lg"
                  state={checking ? "transcribing" : voice.state}
                  level={voice.level}
                  onStart={() => void sayIt()}
                  onStop={voice.stop}
                  label={`Say it (${settings.register})`}
                />
              )}
              {!final && (
                <button onClick={typeInstead} className="text-xs font-semibold text-[var(--muted)] underline underline-offset-2 hover:text-[var(--fg)]">
                  ⌨️ Type this one
                </button>
              )}
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (final) goNext();
                else void check(answer, false);
              }}
              className="flex gap-2"
            >
              <input
                ref={inputRef}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                readOnly={!!final}
                placeholder={`Type the ${settings.register} phrase — kana, kanji or romaji`}
                className="jp min-w-0 flex-1 rounded-full border-[1.5px] border-[var(--outline)] bg-white px-5 py-2.5 outline-none focus:ring-4 focus:ring-[var(--sky)]/60"
              />
              {final ? (
                <button type="submit" className="btn-primary">
                  {roundDone ? "See results 🎉" : "Next →"}
                </button>
              ) : (
                <button type="submit" disabled={!answer.trim() || checking} className="btn-primary">
                  {checking ? "…" : "Check"}
                </button>
              )}
            </form>
          )}
          {!speakMode && !final && (
            <button onClick={() => setTypeThis(false)} className="text-xs font-semibold text-[var(--muted)] underline underline-offset-2 hover:text-[var(--fg)]">
              🎤 Say it instead
            </button>
          )}
          {voice.error && <p className="text-sm text-red-500">{voice.error}</p>}

          {result?.almost && result.match && (
            <div className="pop space-y-2 rounded-2xl bg-amber-50 px-4 py-3">
              <div className="font-semibold">🤏 So close! I heard:</div>
              <div className="jp text-lg">「{answer}」</div>
              <div className="text-xs text-[var(--muted)]">
                Target: <Marks match={result.match} />
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <MicButton size="sm" state={checking ? "transcribing" : voice.state} level={voice.level} onStart={() => void sayIt()} onStop={voice.stop} label="Try again" />
                <button onClick={typeInstead} className="btn">
                  ✏️ That&apos;s not what I said — type it
                </button>
              </div>
            </div>
          )}

          {final && (
            <div className={`pop rounded-2xl px-4 py-3 ${final.correct ? "bg-[var(--bubble-user)]" : "bg-amber-50"}`}>
              <div className="font-semibold">{final.correct ? "⭕ せいかい！ Correct!" : "🔺 Not quite — here's the phrase:"}</div>
              {final.spoken && <div className="jp mt-1 text-sm text-[var(--muted)]">You said: 「{answer}」</div>}
              <div className="mt-1">
                <JpText {...final.rendered.expected} settings={settings} />
              </div>
              {final.otherRegister && (
                <p className="mt-1 text-xs text-[var(--muted)]">
                  You used the {final.register === "polite" ? "casual" : "polite"} version — also correct! In {final.register} style it&apos;s the one above.
                </p>
              )}
              {!final.otherRegister && final.other !== final.expected && (
                <div className="mt-2 flex items-start gap-2 text-xs text-[var(--muted)]">
                  <span className="pt-0.5">{final.register === "polite" ? "Casual" : "Polite"}:</span>
                  <JpText {...final.rendered.other} settings={settings} size="sm" />
                </div>
              )}
              {!final.correct && !explanation && (
                <button onClick={() => void explain()} disabled={explaining} className="btn btn-pink mt-2">
                  {explaining ? "Sakura is thinking…" : "🤔 Why?"}
                </button>
              )}
              {explanation && (
                <div className="mt-2 flex items-start gap-2">
                  <p className="flex-1 text-sm">🌸 {explanation}</p>
                  <SpeakButton size="sm" title="Listen to Sakura's explanation" playing={api.speakingId === "explain"} onClick={() => void speakExplanation(explanation)} />
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}

// ---------- Kotoba: the lesson's 3 new words ----------

/** The previous lesson's kotoba, for the next lesson's quick review (per account, in this browser) */
type LastKotoba = { slug: string; words: Kotoba[] };
const lastKotobaKey = (email?: string | null) => `kotoba-last:${email ?? ""}`;
function readLastKotoba(email?: string | null): LastKotoba | null {
  try {
    const v = localStorage.getItem(lastKotobaKey(email));
    return v ? (JSON.parse(v) as LastKotoba) : null;
  } catch {
    return null;
  }
}
function saveLastKotoba(email: string | null | undefined, slug: string, words: Kotoba[]) {
  try {
    localStorage.setItem(lastKotobaKey(email), JSON.stringify({ slug, words }));
  } catch {}
}

/** Sakura says the word, then its meaning (English voice) */
function speakKotoba(api: AppApi, k: Kotoba) {
  api.stopSpeaking();
  void (async () => {
    await api.speak(k.form, { id: `kotoba:${k.item}`, mood: "happy" });
    await api.speak(k.label, { id: `kotoba:${k.item}`, lang: "en" });
  })();
}

/** First visit to a pattern: the 3 kotoba one by one (listen, optionally repeat), then the pattern */
function KotobaIntro({ api, words, onDone }: { api: AppApi; words: Kotoba[]; onDone: () => void }) {
  const [i, setI] = useState(0);
  const k = words[i];
  const apiRef = useRef(api);
  useEffect(() => {
    apiRef.current = api;
  });
  useEffect(() => {
    const a = apiRef.current;
    a.say(i === 0 ? `New words first! ${words.length} kotoba for this lesson ✨` : `Word ${i + 1}: ${k.label}`);
    if (a.settings.autoSpeak) speakKotoba(a, k);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per word
  }, [i]);
  const last = i === words.length - 1;
  return (
    <section className="pop rounded-2xl border-[1.5px] border-[var(--pink)] bg-gradient-to-b from-white to-[var(--accent-soft)] p-5">
      <div className="flex items-center">
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">Kotoba · {words.length} new words</p>
        <span className="ml-auto flex gap-1.5">
          {words.map((w, j) => (
            <span key={w.item} className={`h-2.5 w-2.5 rounded-full ${j <= i ? "bg-[var(--accent)]" : "bg-[var(--line)]"}`} />
          ))}
        </span>
      </div>
      <div key={k.item} className="pop mt-4 flex flex-col items-center gap-2 text-center">
        <div className="text-4xl font-extrabold">
          <JpText {...k.rendered} settings={api.settings} size="lg" />
        </div>
        <p className="text-lg text-[var(--muted)]">{k.label}</p>
        <div className="mt-2 flex items-center gap-4">
          <SpeakButton playing={api.speakingId === `kotoba:${k.item}`} onClick={() => speakKotoba(api, k)} title="Listen" />
          {/* Repeating is optional, like the examples */}
          <ShadowExample api={api} target={k.form} />
        </div>
        <p className="text-xs text-[var(--muted)]">Listen, and say it if you like 🎤</p>
      </div>
      <div className="mt-5 flex justify-center">
        <button
          onClick={() => {
            api.stopSpeaking();
            if (last) onDone();
            else setI(i + 1);
          }}
          className="btn-primary btn-pink"
        >
          {last ? "Let's learn the pattern →" : "Next word →"}
        </button>
      </div>
    </section>
  );
}

/** After the first visit: the lesson's kotoba as a compact row (tap to hear) */
function KotobaRow({ api, words }: { api: AppApi; words: Kotoba[] }) {
  return (
    <section className="rounded-2xl border-[1.5px] border-[var(--line)] bg-white px-4 py-3">
      <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Kotoba</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {words.map((k) => (
          <button key={k.item} onClick={() => speakKotoba(api, k)} className="flex items-center gap-2 rounded-2xl bg-[var(--accent-soft)] px-3 py-1.5 text-left hover:brightness-95" title="Listen">
            <span className="text-[var(--accent)]">🔊</span>
            <span>
              <JpText {...k.rendered} settings={api.settings} size="sm" />
              <span className="block text-xs text-[var(--muted)]">{k.label}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

/** The next lesson opens with a quick review of the previous lesson's 3 words */
function KotobaReview({ api, words, onDone }: { api: AppApi; words: Kotoba[]; onDone: () => void }) {
  return (
    <section className="pop rounded-2xl border-[1.5px] border-dashed border-[var(--sky)] bg-[var(--sky-soft)] px-4 py-3">
      <div className="flex items-center">
        <p className="text-sm font-bold">🔁 Quick review: last lesson&apos;s words</p>
        <button onClick={onDone} className="btn ml-auto text-xs">
          Got it ✓
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {words.map((k) => (
          <button key={k.item} onClick={() => speakKotoba(api, k)} className="flex items-center gap-2 rounded-2xl bg-white px-3 py-1.5 text-left hover:brightness-95" title="Listen">
            <span className="text-[var(--sky)]">🔊</span>
            <span>
              <JpText {...k.rendered} settings={api.settings} size="sm" />
              <span className="block text-xs text-[var(--muted)]">{k.label}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
