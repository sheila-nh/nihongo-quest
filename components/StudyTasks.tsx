"use client";

import { useEffect, useRef, useState } from "react";
import type { AppApi } from "./useApp";
import MicButton from "./MicButton";
import { transcriptFor, useVoiceInput } from "./useVoiceInput";
import type { Question, Questionnaire } from "@/data/studyQuestionnaires";
import WardrobeIcon from "./WardrobeIcon";

type PublicItem =
  | { id: string; kind: "speak"; situation: string; pieces: { ja: string; romaji: string }[] }
  | { id: string; kind: "listen"; audio: string; options: string[] };

/**
 * A learning test (pre, immediate post or delayed): speaking items are recorded and stored, listening items are played
 * in Sakura's slow voice, at most twice (automatically + one replay; was once until 5 Dec, too fast for beginners). No feedback is given (docx 20.7). Answered items are skipped on resume.
 */
export function TestRunner({ api, day, taskKey, onDone }: { api: AppApi; day: number; taskKey: string; onDone: () => void }) {
  const [items, setItems] = useState<PublicItem[] | null>(null);
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  const [started, setStarted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/study/test?day=${day}&key=${taskKey}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error ?? "Error");
        setItems(d.items);
        setAnswered(new Set(d.answered));
      })
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, [day, taskKey]);

  if (error) return <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>;
  if (!items) return <p className="text-sm text-[var(--muted)]">読み込み中…</p>;
  const left = items.filter((i) => !answered.has(i.id));
  const current = left[0];
  const n = items.length - left.length + 1;

  if (!started) {
    const delayed = taskKey === "delayed";
    return (
      <div className="space-y-3 text-sm">
        <p className="text-base font-bold">{delayed ? "Final check" : taskKey === "pretest" ? "Quick check (before)" : "Quick check (after)"} · {items.length} questions</p>
        <p className="rounded-2xl bg-[var(--accent-soft)] px-3 py-2">
          {taskKey === "pretest"
            ? "This check shows what you can already do before today's lesson. Most people don't know these yet, and that's exactly the point."
            : taskKey === "posttest"
              ? "This check shows what you can do right after today's lesson."
              : "This check shows what you still remember a few days later."}{" "}
          Please answer <b>on your own</b>, without a dictionary, a translator or AI. Your honest answers are what make the study useful.
        </p>
        {/* Complete beginners found the checks discouraging (Dec 2026): say plainly that not knowing is expected */}
        {!delayed && (
          <p className="rounded-2xl border-[1.5px] border-dashed border-[var(--pink)] bg-white px-3 py-2">
            {taskKey === "pretest" ? (
              <>
                🌱 <b>New to Japanese?</b> You are not expected to know any of this yet. Tap &quot;I can&apos;t answer this one&quot; whenever you don&apos;t know, and move on. You&apos;ll learn it in today&apos;s lesson.
              </>
            ) : (
              <>
                🌱 <b>Still finding some hard?</b> That&apos;s completely normal after one short lesson, especially if you&apos;re new to Japanese. Try what you can, and skip the rest.
              </>
            )}
          </p>
        )}
        <ul className="list-disc space-y-1 pl-5">
          <li>Some questions ask you to <b>say a sentence in Japanese</b>. The words you need are shown. Tap the mic and speak.</li>
          <li>Others play a Japanese sentence slowly. You can listen <b>twice</b>. Choose what it means.</li>
          <li>It&apos;s fine not to know: just say what you can, or tap &quot;I can&apos;t answer this one&quot;. This isn&apos;t a mark for you, and you won&apos;t see right or wrong answers.</li>
        </ul>
        <button onClick={() => setStarted(true)} className="btn-primary btn-pink w-full">
          {left.length < items.length ? `Continue (${items.length - left.length}/${items.length})` : "▶ Start"}
        </button>
      </div>
    );
  }
  if (!current) {
    return (
      <div className="space-y-3 text-center text-sm">
        <p className="text-base font-bold">Done! ありがとう 🌸</p>
        <button onClick={onDone} className="btn-primary w-full">
          Back to the plan
        </button>
      </div>
    );
  }
  const next = () => setAnswered((a) => new Set(a).add(current.id));
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <span>
          Question {n} of {items.length}
        </span>
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--line)]">
          <span className="block h-full rounded-full bg-[var(--pink)]" style={{ width: `${((n - 1) / items.length) * 100}%` }} />
        </span>
      </div>
      {current.kind === "speak" ? (
        <SpeakItem key={current.id} api={api} day={day} taskKey={taskKey} item={current} onNext={next} />
      ) : (
        <ListenItem key={current.id} api={api} day={day} taskKey={taskKey} item={current} onNext={next} />
      )}
    </div>
  );
}

async function postAnswer(fields: Record<string, string>): Promise<string | null> {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  const r = await fetch("/api/study/test", { method: "POST", body: form });
  if (r.ok) return null;
  const d = await r.json().catch(() => ({}));
  return d.error ?? "Something went wrong.";
}

function SpeakItem({ api, day, taskKey, item, onNext }: { api: AppApi; day: number; taskKey: string; item: Extract<PublicItem, { kind: "speak" }>; onNext: () => void }) {
  const voice = useVoiceInput(api.setPose);
  const [recorded, setRecorded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const showRomaji = api.settings.scriptMode !== "kana";
  const showJa = api.settings.scriptMode !== "romaji";

  const record = async () => {
    setError(null);
    api.stopSpeaking();
    const r = await voice.record({ url: "/api/study/test", fields: { day: String(day), key: taskKey, itemId: item.id }, acceptEmpty: true });
    if (r) setRecorded(true);
  };
  const skip = async () => {
    const e = await postAnswer({ day: String(day), key: taskKey, itemId: item.id, skipped: "1" });
    if (e) setError(e);
    else onNext();
  };

  return (
    <div className="space-y-3 rounded-2xl bg-white p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">Say it in Japanese</p>
      <p className="text-lg font-bold">{item.situation}</p>
      <div className="flex flex-wrap gap-2">
        {item.pieces.map((p) => (
          <span key={p.ja} className="chip text-sm">
            {showJa && <span className="jp font-bold">{p.ja}</span>}
            {showJa && showRomaji && <span className="text-[var(--muted)]"> · </span>}
            {showRomaji && <span className={showJa ? "text-[var(--muted)]" : "font-bold"}>{p.romaji}</span>}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <MicButton size="lg" state={voice.state} level={voice.level} onStart={() => void record()} onStop={voice.stop} label={recorded ? "Record again" : "Tap and speak"} />
        {recorded && <span className="text-sm font-semibold text-green-700">Recorded ✓</span>}
      </div>
      {(voice.error || error) && <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{voice.error ?? error}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onNext} disabled={!recorded || voice.state !== "idle"} className="btn-primary">
          Next →
        </button>
        {!recorded && (
          <button onClick={() => void skip()} className="text-xs text-[var(--muted)] underline">
            I can&apos;t answer this one
          </button>
        )}
      </div>
    </div>
  );
}

const MAX_PLAYS = 2;

function ListenItem({ api, day, taskKey, item, onNext }: { api: AppApi; day: number; taskKey: string; item: Extract<PublicItem, { kind: "listen" }>; onNext: () => void }) {
  /** How often the sentence was played (MAX_PLAYS: once automatically + one replay, the same for everyone) */
  const [plays, setPlays] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const autoplayed = useRef(false);

  const play = () => {
    setPlays((n) => n + 1);
    void api.speak(item.audio, { lang: "ja", slow: true });
  };
  useEffect(() => {
    if (autoplayed.current) return;
    autoplayed.current = true;
    const t = setTimeout(play, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- play once when the item appears
  }, []);

  const submit = async () => {
    if (choice === null) return;
    setBusy(true);
    const e = await postAnswer({ day: String(day), key: taskKey, itemId: item.id, choice: String(choice) });
    setBusy(false);
    if (e) setError(e);
    else onNext();
  };

  return (
    <div className="space-y-3 rounded-2xl bg-white p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">Listen and choose</p>
      <div className="flex items-center gap-3">
        <button onClick={play} disabled={plays >= MAX_PLAYS} className="btn">
          🔊 {plays === 0 ? "Play" : plays < MAX_PLAYS ? "Play again" : "Played twice"}
        </button>
        <span className="text-xs text-[var(--muted)]">{plays < MAX_PLAYS ? `You can listen ${plays === 0 ? "twice" : "one more time"}.` : "No more replays for this one."}</span>
      </div>
      <p className="text-sm font-semibold">What does it mean?</p>
      <div className="grid gap-2">
        {item.options.map((o, i) => (
          <button
            key={o}
            onClick={() => setChoice(i)}
            className={`rounded-2xl border-[1.5px] px-3 py-2 text-left text-sm ${choice === i ? "border-[var(--pink)] bg-[var(--accent-soft)] font-semibold" : "border-[var(--line)] bg-white"}`}
          >
            {String.fromCharCode(97 + i)}) {o}
          </button>
        ))}
      </div>
      {error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      <button onClick={() => void submit()} disabled={choice === null || busy} className="btn-primary">
        Next →
      </button>
    </div>
  );
}

/** Background questions, the API-R and the gamification survey: every question on one scrollable page */
export function QuestionnaireForm({ qn, day, onDone }: { qn: Questionnaire; day: number; onDone: () => void }) {
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [missing, setMissing] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (id: string, v: unknown) => {
    setAnswers((a) => ({ ...a, [id]: v }));
    setMissing((m) => {
      const n = new Set(m);
      n.delete(id);
      return n;
    });
  };

  const submit = async () => {
    const miss = qn.questions.filter((q) => q.type !== "open" && (answers[q.id] === undefined || answers[q.id] === ""));
    if (miss.length) {
      setMissing(new Set(miss.map((q) => q.id)));
      setError(`Please answer every question (${miss.length} left).`);
      return;
    }
    setBusy(true);
    setError(null);
    const r = await fetch("/api/study/response", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ day, key: qn.kind, answers }) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (r.ok) onDone();
    else {
      setError(d.error ?? "Something went wrong.");
      if (Array.isArray(d.missing)) setMissing(new Set(d.missing));
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <p className="text-base font-bold">{qn.title}</p>
        <p className="text-sm text-[var(--muted)]">{qn.intro}</p>
      </div>
      <ol className="space-y-2">
        {qn.questions.map((q, i) => (
          <li key={q.id} className={`rounded-2xl border-[1.5px] bg-white p-3 ${missing.has(q.id) ? "border-red-300" : "border-transparent"}`}>
            <p className="mb-2 text-sm font-semibold">
              {i + 1}. {q.text}
            </p>
            <QuestionInput q={q} value={answers[q.id]} onChange={(v) => set(q.id, v)} />
          </li>
        ))}
      </ol>
      {error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      <button onClick={() => void submit()} disabled={busy} className="btn-primary btn-pink w-full">
        {busy ? "…" : "Send"}
      </button>
    </div>
  );
}

function QuestionInput({ q, value, onChange }: { q: Question; value: unknown; onChange: (v: unknown) => void }) {
  if (q.type === "scale") {
    return (
      <div className="grid grid-cols-5 gap-1">
        {q.labels.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => onChange(i + 1)}
            className={`flex flex-col items-center gap-0.5 rounded-xl border-[1.5px] px-1 py-1.5 text-[11px] leading-tight ${value === i + 1 ? "border-[var(--pink)] bg-[var(--accent-soft)] font-bold" : "border-[var(--line)]"}`}
          >
            <span className="text-sm font-bold">{i + 1}</span>
            <span className="text-center">{label}</span>
          </button>
        ))}
      </div>
    );
  }
  if (q.type === "choice") {
    return (
      <div className="grid gap-1.5">
        {q.options.map((o) => (
          <label key={o} className={`flex cursor-pointer items-center gap-2 rounded-xl border-[1.5px] px-3 py-1.5 text-sm ${value === o ? "border-[var(--pink)] bg-[var(--accent-soft)]" : "border-[var(--line)]"}`}>
            <input type="radio" checked={value === o} onChange={() => onChange(o)} className="accent-[var(--pink)]" />
            {o}
          </label>
        ))}
      </div>
    );
  }
  if (q.type === "number") {
    return (
      <input
        // a text field that only takes digits (a number field also accepts "e", "-" and "." for scientific notation)
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={String(q.max).length}
        value={typeof value === "number" ? String(value) : ""}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "");
          onChange(digits === "" ? undefined : Number(digits));
        }}
        className="field w-28"
      />
    );
  }
  return <textarea value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value)} maxLength={1000} rows={3} className="field w-full" placeholder="(optional)" />;
}

/**
 * Day-1 tutorial (docx 20.6): Sakura in both versions on a pattern outside the study sets (〜をください), a microphone
 * check, and a short tour of the game features. The versions are only called "version 1/2" (no hint at the study's
 * purpose); the day-1 condition comes last, so the session continues in the version it started with.
 */
export function TutorialRunner({ api, day, firstCondition, onDone }: { api: AppApi; day: number; firstCondition: "A" | "B" | null; onDone: () => void }) {
  // Show the other version first, the day's own version last
  const order: boolean[] = firstCondition === "B" ? [false, true] : [true, false]; // true = still
  const [step, setStep] = useState(0); // 0 intro, 1 version 1, 2 mic, 3 version 2, 4 features
  const [mic, setMic] = useState<"ok" | "tried" | "skipped" | null>(null);
  const [busy, setBusy] = useState(false);
  const setOverride = api.setStillOverride;

  useEffect(() => () => setOverride(null), [setOverride]);

  const finish = async () => {
    setBusy(true);
    await fetch("/api/study/response", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ day, key: "tutorial", answers: { mic: mic ?? "skipped" } }) });
    setOverride(null);
    setBusy(false);
    onDone();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <span>Getting started · step {step + 1} of 5</span>
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--line)]">
          <span className="block h-full rounded-full bg-[var(--pink)]" style={{ width: `${(step / 4) * 100}%` }} />
        </span>
      </div>
      {step === 0 && (
        <div className="space-y-3 rounded-2xl bg-white p-4 text-sm">
          <p className="text-lg font-bold">Meet Sakura! 🌸</p>
          <p>In this study you will practise with Sakura in two versions of the app. Let&apos;s try both, and check that your microphone works.</p>
          <button onClick={() => setStep(1)} className="btn-primary btn-pink w-full">
            ▶ Start
          </button>
        </div>
      )}
      {(step === 1 || step === 3) && <VersionDemo key={step} api={api} still={order[step === 1 ? 0 : 1]} n={step === 1 ? 1 : 2} onNext={() => setStep(step + 1)} />}
      {step === 2 && <MicCheck api={api} onNext={(r) => { setMic(r); setStep(3); }} />}
      {step === 4 && (
        <div className="space-y-3 rounded-2xl bg-white p-4 text-sm">
          <p className="text-lg font-bold">A few things you&apos;ll see</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            <li className="flex items-center gap-3 rounded-2xl bg-[var(--accent-soft)] p-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- static badge art */}
              <img src="/img/badges/first-correct.webp" alt="" className="h-12 w-12" />
              <span><b>Badges</b> pop up when you reach a goal, like your first correct answer.</span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-[var(--accent-soft)] p-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- static wardrobe art */}
              <img src="/img/wardrobe/outfit-pink.webp" alt="" className="h-12 w-12" />
              <span>Each badge unlocks something for <b>Sakura&apos;s wardrobe</b> (12 items to collect). Claim it and she wears it.</span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-[var(--accent-soft)] p-3">
              <span className="text-3xl">🔥</span>
              <span>Practise every day to grow your <b>day streak</b>.</span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-[var(--accent-soft)] p-3">
              <span className="text-3xl">📅</span>
              <span>Your <b>study plan</b> shows today&apos;s steps. One short session a day (15–25 minutes).</span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-[var(--accent-soft)] p-3 sm:col-span-2">
              <span className="text-3xl">👆</span>
              <span>
                <b>Tap Sakura</b> (her head, face, hands…) whenever you like: she reacts to you!
              </span>
            </li>
          </ul>
          <button onClick={() => void finish()} disabled={busy} className="btn-primary btn-pink w-full">
            {busy ? "…" : "I'm ready!"}
          </button>
        </div>
      )}
    </div>
  );
}

function VersionDemo({ api, still, n, onNext }: { api: AppApi; still: boolean; n: number; onNext: () => void }) {
  const [playing, setPlaying] = useState(true);
  const started = useRef(false);
  const apiRef = useRef(api);
  useEffect(() => {
    apiRef.current = api;
  });

  const play = async () => {
    const a = apiRef.current;
    setPlaying(true);
    a.setStillOverride(still);
    await new Promise((r) => setTimeout(r, still ? 1800 : 400)); // a still Sakura settles first
    a.gesture("wave");
    await a.speak("こんにちは！さくらです。", { lang: "ja" });
    a.setPose("explaining");
    await a.speak("To ask for something, say the thing, then o kudasai. For example:", { lang: "en" });
    await a.speak("水をください。", { lang: "ja" });
    await a.speak("Water, please.", { lang: "en" });
    a.setPose("idle");
    a.gesture("thumbsUp");
    setPlaying(false);
  };
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void play();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- plays once when the step opens
  }, []);

  return (
    <div className="space-y-3 rounded-2xl bg-white p-4 text-sm">
      <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">Sakura · version {n} of 2</p>
      <p>Watch and listen to Sakura.</p>
      <p className="rounded-2xl bg-[var(--accent-soft)] px-3 py-2">
        <span className="jp text-base font-bold">水をください。</span> <span className="text-[var(--muted)]">mizu o kudasai · Water, please.</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => void play()} disabled={playing} className="btn">
          🔁 Again
        </button>
        <button onClick={onNext} disabled={playing} className="btn-primary">
          Next →
        </button>
      </div>
    </div>
  );
}

function MicCheck({ api, onNext }: { api: AppApi; onNext: (r: "ok" | "tried" | "skipped") => void }) {
  const voice = useVoiceInput(api.setPose);
  const [heard, setHeard] = useState<{ text: string; good: boolean } | null>(null);

  const record = async () => {
    api.stopSpeaking();
    const r = await voice.record({ target: "水をください" });
    if (!r) return;
    const good = (r.match?.score ?? 0) >= 0.6;
    setHeard({ text: transcriptFor(r, api.settings), good });
    api.gesture(good ? "clap" : "nod");
  };

  return (
    <div className="space-y-3 rounded-2xl bg-white p-4 text-sm">
      <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">Your turn · microphone check</p>
      <p>
        Tap the mic and say <b className="jp">水をください</b> <span className="text-[var(--muted)]">(mizu o kudasai)</span>.
      </p>
      <MicButton size="lg" state={voice.state} level={voice.level} onStart={() => void record()} onStop={voice.stop} label={heard ? "Try again" : "Tap and speak"} />
      {heard && (
        <p className={`rounded-2xl px-3 py-2 ${heard.good ? "bg-green-50 text-green-800" : "bg-[var(--accent-soft)]"}`}>
          I heard: <b>{heard.text}</b> {heard.good ? "— great, your microphone works! 🎉" : "— good try! The microphone works; try once more if you like."}
        </p>
      )}
      {voice.error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-red-600">{voice.error} If it keeps failing, check that the browser may use the microphone.</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => onNext(heard?.good ? "ok" : heard ? "tried" : "skipped")} disabled={!heard} className="btn-primary">
          Next →
        </button>
        {!heard && (
          <button onClick={() => onNext("skipped")} className="text-xs text-[var(--muted)] underline">
            My microphone doesn&apos;t work
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Before the day-5 gamification survey: all 12 wardrobe items, the ones the participant unlocked in colour and the
 * others locked, so they rate the wardrobe knowing that the full app has many more items than they reached in 5 days.
 */
export function WardrobePreview() {
  const [items, setItems] = useState<{ id: string; icon: string; name: string; state: string; badgeTitle: string }[] | null>(null);
  useEffect(() => {
    fetch("/api/wardrobe")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setItems(d?.items ?? null))
      .catch(() => {});
  }, []);
  if (!items) return null;
  const unlocked = items.filter((i) => i.state !== "locked").length;
  return (
    <div className="space-y-2 rounded-2xl border-[1.5px] border-[var(--pink)] bg-[var(--accent-soft)] p-3 text-sm">
      <p className="font-bold">👗 Sakura&apos;s wardrobe in the full app</p>
      <p>
        You unlocked <b>{unlocked}</b> of <b>{items.length}</b> items in these five days. In the full app, every badge unlocks a new outfit, hairstyle,
        background or accessory for Sakura.
      </p>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {items.map((i) => (
          <div key={i.id} className="flex flex-col items-center text-center" title={i.state === "locked" ? `${i.name} · badge: ${i.badgeTitle}` : i.name}>
            <span className="relative">
              <WardrobeIcon id={i.id} icon={i.icon} className="h-12 w-12 sm:h-14 sm:w-14" dim={i.state === "locked"} />
              {i.state === "locked" && <span className="absolute -bottom-0.5 -right-0.5 text-xs">🔒</span>}
            </span>
            <span className="mt-0.5 text-[10px] leading-tight">{i.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
