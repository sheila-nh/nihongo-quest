"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import JpText from "./JpText";
import MixedText from "./MixedText";
import MicButton from "./MicButton";
import { transcriptFor, useVoiceInput, type Suggestion } from "./useVoiceInput";
import { Seg } from "./AppShell";
import type { AppApi } from "./useApp";
import type { ConversationDTO } from "@/lib/conversations";
import { LEVELS, SCENARIOS, scenarioById } from "@/lib/scenarios";

/** Topic dropdown: the guided roleplay topics first, the open-ended Free talk and Ask Sakura at the bottom */
const OPEN_ENDED: ScenarioId[] = ["free", "grammar"];
const TOPIC_ORDER = [...SCENARIOS.filter((s) => !OPEN_ENDED.includes(s.id)), ...OPEN_ENDED.map((id) => scenarioById(id))];
import type { ChatMessage, ScenarioId, TutorReply } from "@/lib/types";
import type { MissionDTO, MissionProgressDTO } from "@/lib/missionTypes";
import { HINT_CHIPS_AFTER, HINT_EXAMPLE_AFTER, MissionCard, MissionResult, Stars } from "./MissionPanel";
import Confetti from "./Confetti";
import { isPhone } from "@/lib/device";

/** Short line for the speech bubble over the classroom */
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** What Sakura says (as herself, out of role) when a scenario is finished; one is picked at random */
const CELEBRATIONS: [string, string][] = [
  ["やったね！ミッションクリア！", "You did it! Mission complete!"],
  ["すごい！よくできました！", "Amazing! Well done!"],
  ["おめでとう！上手でしたよ！", "Congratulations! You did great!"],
  ["できたね！その調子！", "You did it! Keep it up!"],
];

function bubbleText(reply: TutorReply, english: boolean) {
  const t = english && reply.english ? reply.english : reply.japanese;
  return t.length > 90 ? t.slice(0, 88) + "…" : t;
}

type Props = { api: AppApi; patternToStart: string | null; scenarioToStart?: ScenarioId | null; onPatternStarted: () => void };

export default function ConversationView({ api, patternToStart, scenarioToStart, onPatternStarted }: Props) {
  const { settings, setSetting } = api;
  const listRef = useRef<HTMLDivElement>(null);
  const voice = useVoiceInput(api.setPose);

  const [conversation, setConversation] = useState<ConversationDTO | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(!!patternToStart || !!scenarioToStart);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState("");
  /** "Did you mean…?" after a mission answer by voice: the closest phrase the learner was shown */
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const listening = voice.state === "listening";

  // Guided missions: current scenario, stars per topic/pattern, and the hint timer for the current step
  const [mission, setMission] = useState<MissionDTO | null>(null);
  const [progress, setProgress] = useState<MissionProgressDTO>({});
  // Seconds the learner has had the current question (Sakura done speaking, box empty), keyed by question so a new one starts at 0
  const [wait, setWait] = useState<{ key: string | null; secs: number }>({ key: null, secs: 0 });
  // When the current question was first ready, for the research log
  const readyAt = useRef<{ key: string; at: number } | null>(null);
  const stepKey = mission && !mission.completed ? `${conversation?.id}:${mission.stepIndex}:${messages.length}` : null;
  const waited = wait.key === stepKey ? wait.secs : 0;
  const hintLevel = !mission?.step ? 0 : Math.max(mission.retry ? 2 : 1, waited >= HINT_EXAMPLE_AFTER ? 3 : waited >= HINT_CHIPS_AFTER ? 2 : 1);

  const loadProgress = () =>
    fetch("/api/missions/progress")
      .then((r) => r.json())
      .then((d) => d.progress && setProgress(d.progress))
      .catch(() => {});

  // If audio never reports that it ended (blocked autoplay, stalled TTS), stop waiting for it after 20 s
  const [staleSpeech, setStaleSpeech] = useState<string | null>(null);
  useEffect(() => {
    if (!api.speakingId) return;
    const id = api.speakingId;
    const tm = setTimeout(() => setStaleSpeech(id), 20_000);
    return () => clearTimeout(tm);
  }, [api.speakingId]);
  const speaking = !!api.speakingId && staleSpeech !== api.speakingId;

  // Count only while the question is really waiting: not loading, Sakura not speaking, nothing typed yet
  const counting = !!stepKey && !loading && !speaking && !listening;
  useEffect(() => {
    if (!counting || !stepKey) return;
    if (readyAt.current?.key !== stepKey) readyAt.current = { key: stepKey, at: Date.now() };
    if (input.trim()) return;
    const iv = setInterval(() => setWait((w) => ({ key: stepKey, secs: (w.key === stepKey ? w.secs : 0) + 1 })), 1000);
    return () => clearInterval(iv);
  }, [counting, input, stepKey]);

  const apiRef = useRef(api);
  // The conversation on screen, so a delayed celebration can tell if the learner has already moved on
  const conversationIdRef = useRef<string | null>(null);
  /** Bumped to replay the confetti burst */
  const [confetti, setConfetti] = useState(0);
  useEffect(() => {
    conversationIdRef.current = conversation?.id ?? null;
  }, [conversation?.id]);
  useEffect(() => {
    apiRef.current = api;
  });
  // Perxona: Sakura looks like she's listening while the mic records
  useEffect(() => {
    apiRef.current.setListening(listening);
  }, [listening]);

  /** Show Sakura's reply: set her mood and (optionally) speak it. Resolves when she has finished saying it. */
  const present = (msg: (ChatMessage & { skipGesture?: boolean }) | undefined): Promise<void> => {
    if (msg?.role !== "tutor") return Promise.resolve();
    apiRef.current.setMood(msg.reply.expression);
    // Body language: a gentle head tilt when she corrects something, a little nod otherwise
    if (!msg.skipGesture) apiRef.current.gesture(msg.reply.correction?.corrected ? "tilt" : "nod");
    apiRef.current.say(bubbleText(msg.reply, apiRef.current.settings.english));
    if (apiRef.current.settings.autoSpeak) return apiRef.current.speak(msg.reply.japanese, { id: msg.id, mood: msg.reply.expression }).catch(() => {});
    return sleep(2500); // no voice: give the learner time to read the closing line
  };

  /**
   * A finished scenario: once Sakura has said her closing line (in role), she steps out of the role and
   * celebrates with the learner (cheer, then clapping, and a short line). Skipped if the learner moved on.
   */
  const celebrate = async (afterClosing: Promise<void>, conversationId: string) => {
    await afterClosing;
    await sleep(350);
    if (conversationIdRef.current !== conversationId) return;
    const [ja, en] = CELEBRATIONS[Math.floor(Math.random() * CELEBRATIONS.length)];
    const a = apiRef.current;
    a.setMood("happy");
    a.gesture("cheer");
    setConfetti((n) => n + 1);
    setTimeout(() => conversationIdRef.current === conversationId && apiRef.current.gesture("clap"), 1900);
    a.say(a.settings.english ? `${ja} — ${en}` : ja);
    if (a.settings.autoSpeak) void a.speak(ja, { id: "celebrate", mood: "happy" });
  };

  /** POST a new conversation; state is only updated when the response arrives */
  const requestConversation = (body: { scenario?: ScenarioId; patternSlug?: string; restart?: string }) => {
    apiRef.current.stopSpeaking();
    apiRef.current.setMood("thinking");
    apiRef.current.say("うーん… let me think 🤔");
    return fetch("/api/conversations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(async (res) => {
        const data = await res.json();
        if (data.conversation) setConversation(data.conversation);
        setMessages(data.messages ?? []);
        setMission(data.mission ?? null);
        if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
        apiRef.current.gesture("bow"); // はじめまして — a new conversation starts with a bow
        present({ ...data.messages?.[0], skipGesture: true });
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : String(e));
        apiRef.current.setMood("sad");
        apiRef.current.say("Oops… something went wrong 😢");
      })
      .finally(() => {
        setLoading(false);
        setLoaded(true);
      });
  };

  const startConversation = (body: { scenario?: ScenarioId; patternSlug?: string; restart?: string }) => {
    setLoading(true);
    setError(null);
    setMessages([]);
    setMission(null);
    return requestConversation(body);
  };

  // On mount: open a pattern practice or a new topic scenario if requested (home road map), otherwise resume the latest conversation
  // React Strict Mode runs mount effects twice in development: start (or load) only once
  const mountedOnce = useRef(false);
  useEffect(() => {
    if (mountedOnce.current) return;
    mountedOnce.current = true;
    if (patternToStart || scenarioToStart) {
      onPatternStarted();
      void requestConversation(patternToStart ? { patternSlug: patternToStart } : { scenario: scenarioToStart! }); // loading already starts true
      void loadProgress();
      return;
    }
    fetch("/api/conversations")
      .then((r) => r.json())
      .then((d) => {
        setConversation(d.conversation ?? null);
        setMessages(d.messages ?? []);
        setMission(d.mission ?? null);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
    void loadProgress();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per mount (the shell remounts us via key)
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  /** The text box holds a mic transcript (logged with mission answers: spoken vs typed) */
  const usedMic = useRef(false);
  const send = async () => {
    const text = input.trim();
    if (!text || loading || !conversation || mission?.completed) return;
    const spoken = usedMic.current;
    usedMic.current = false;
    const responseMs = readyAt.current?.key === stepKey ? Date.now() - readyAt.current.at : null;
    api.stopSpeaking();
    setInput("");
    setSuggestion(null);
    const tempId = `tmp-${Date.now()}`;
    setMessages((m) => [...m, { id: tempId, role: "user", text }]);
    setLoading(true);
    setError(null);
    api.setMood("thinking");
    api.say("うーん… 🤔");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: conversation.id, text, ...(mission ? { hintLevel, responseMs, spoken } : {}) }),
      });
      const data = await res.json();
      if (data.userMessage) setMessages((m) => m.map((x) => (x.id === tempId ? data.userMessage : x)));
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
      setMessages((m) => [...m, data.message]);
      const closing = present(data.message);
      if (data.mission) {
        setMission(data.mission);
        if (data.mission.completed) {
          // A finished scenario: Sakura celebrates after her closing line, and the star count is refreshed
          void celebrate(closing, conversation.id);
          void loadProgress();
        }
      }
      api.refreshWardrobe(); // messages count towards badges
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      api.setMood("sad");
      api.say("Oops… something went wrong 😢");
    } finally {
      setLoading(false);
    }
  };

  const changeScenario = (scenario: ScenarioId) => {
    setSetting("scenario", scenario);
    if (conversation && messages.length > 1 && !confirm("Start a new conversation? The current one is saved in your history.")) return;
    void startConversation({ scenario });
  };

  /** Whisper: the transcript lands in the box so the learner can check it before sending */
  const startMic = async () => {
    api.stopSpeaking();
    setSuggestion(null);
    // In a mission, the step's hint words help speech recognition catch learner pronunciation, and the phrases the
    // learner was shown (example + whole hint phrases) can come back as a "Did you mean…?" suggestion
    const step = mission?.step;
    const shown = step ? [step.example.ja, ...step.hints.filter((h) => !h.includes("〜") && h.length >= 4)] : [];
    const r = await voice.record(step ? { prompt: step.hints.join(" "), suggest: shown } : {});
    if (!r) return;
    setSuggestion(r.suggestion);
    const said = transcriptFor(r, apiRef.current.settings);
    usedMic.current = true;
    setInput((cur) => (cur.trim() ? `${cur.trim()} ${said}` : said));
  };

  const scenario = scenarioById(settings.scenario);
  const isPattern = conversation?.mode === "PATTERN" && conversation.pattern;

  const phone = isPhone();
  const toolbar = isPattern ? (
    <>
      <span className="card flex h-11 min-w-0 items-center gap-2 !rounded-xl px-3 text-sm sm:h-12">
        <span>🧩</span>
        <b className="jp truncate">{conversation.pattern!.title}</b>
        <span className="hidden truncate text-[var(--muted)] xl:inline">{conversation.pattern!.meaning}</span>
        {!api.studyActive && progress[`pattern:${conversation.pattern!.slug}`] && <Stars {...progress[`pattern:${conversation.pattern!.slug}`]} className="text-[var(--accent)]" />}
      </span>
      {!api.studyActive && <Seg value={settings.register} onChange={(v) => setSetting("register", v)} options={[["polite", "Polite"], ["casual", "Casual"]]} />}
      {api.studyActive ? (
        <button onClick={api.goHome} className="btn h-10">
          ← Study plan
        </button>
      ) : (
        <button onClick={() => void startConversation({ scenario: settings.scenario })} className="btn h-10">
          ← Back to topics
        </button>
      )}
    </>
  ) : (
    <>
      <label className="card flex h-10 min-w-0 flex-1 basis-0 items-center gap-1 !rounded-xl pl-3 pr-1 text-sm sm:h-12 sm:flex-none sm:basis-auto sm:text-base">
        <span className="hidden text-[var(--muted)] sm:inline">Topic:</span>
        <select
          value={settings.scenario}
          onChange={(e) => changeScenario(e.target.value as ScenarioId)}
          className="min-w-0 flex-1 cursor-pointer bg-transparent py-1 pr-1 font-bold outline-none"
        >
          {TOPIC_ORDER.map((s) => (
            <option key={s.id} value={s.id}>
              {s.emoji} {s.label}
              {/* Compact stars so the chosen topic fits; phones show only the count */}
              {progress[s.id] ? `  ★${progress[s.id].done}${phone ? "" : `/${progress[s.id].total}`}` : ""}
            </option>
          ))}
        </select>
      </label>
      {/* Level: buttons from sm up, a small dropdown on phones (leaves room for the topic name) */}
      <div className="hidden sm:block">
        <div className="seg" title="Japanese level">
          {LEVELS.map((l) => (
            <button key={l.id} aria-pressed={settings.level === l.id} onClick={() => setSetting("level", l.id)} title={l.hint}>
              {l.label}
            </button>
          ))}
        </div>
      </div>
      <label className="card flex h-10 shrink-0 items-center !rounded-xl px-2 text-sm font-bold sm:hidden" title="Japanese level">
        <select value={settings.level} onChange={(e) => setSetting("level", e.target.value as typeof settings.level)} className="cursor-pointer bg-transparent outline-none">
          {LEVELS.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
      </label>
      {conversation && (
        <button onClick={() => changeScenario(settings.scenario)} className="btn" title="New conversation">
          ↺<span className="hidden sm:inline"> New</span>
        </button>
      )}
    </>
  );

  return (
    <>
      {api.toolbarEl && createPortal(toolbar, api.toolbarEl)}
      {confetti > 0 && <Confetti key={confetti} />}

      <div ref={listRef} className="scroll-soft min-h-12 flex-1 space-y-4 overflow-y-auto px-3 py-4 sm:px-5">
        {loaded && !conversation && !loading ? (
          <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center gap-4 text-center">
            <p className="jp text-3xl font-extrabold text-[var(--accent)]">はじめましょう！</p>
            <p className="text-[var(--muted)]">
              Chat with Sakura in Japanese.
              <br />
              Topic: <b className="text-[var(--fg)]">{scenario.emoji} {scenario.label}</b>
            </p>
            <button onClick={() => void startConversation({ scenario: settings.scenario })} className="btn-primary">
              Start conversation ✨
            </button>
            <p className="text-xs text-[var(--muted)]">Answer in Japanese (kana, kanji or romaji), or in English if you&apos;re stuck.</p>
          </div>
        ) : (
          messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="flex justify-end">
                <div className="max-w-[80%] rounded-2xl rounded-br-md bg-[var(--bubble-user)] px-4 py-2.5">
                  <div className="mb-0.5 text-right text-[10px] font-bold uppercase tracking-wider text-[#5f8a58]">You</div>
                  <div className="jp">{m.text}</div>
                </div>
              </div>
            ) : (
              <TutorBubble key={m.id} id={m.id} reply={m.reply} api={api} />
            ),
          )
        )}
        {mission?.completed && !loading &&
          (api.studyActive ? (
            // Study: one fixed scenario per pattern, so the plan is linear: back to the study plan for the next task
            <MissionResult
              mission={mission}
              settings={settings}
              hideStars
              note="Well done! Next step: go back to your study plan for today's next task."
              againLabel="Next step → Study plan"
              onAgain={api.goHome}
              restartLabel="↻ Practise again"
              onRestart={() => conversation && void startConversation({ restart: conversation.id })}
            />
          ) : (
            <MissionResult
              mission={mission}
              settings={settings}
              againLabel={isPattern ? "▶ Practise with another situation" : "▶ Play another scenario"}
              onAgain={() => void startConversation(isPattern ? { patternSlug: conversation!.pattern!.slug } : { scenario: settings.scenario })}
              onRestart={() => conversation && void startConversation({ restart: conversation.id })}
            />
          ))}
        {loading && (
          <div className="flex items-center gap-2">
            <SakuraIcon />
            <div className="rounded-2xl rounded-tl-md bg-[var(--bubble-tutor)] px-4 py-2.5 text-sm text-[var(--muted)]">
              <span className="dots" /> thinking…
            </div>
          </div>
        )}
        {error && <div className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}
        {voice.error && <div className="rounded-2xl bg-amber-50 px-3 py-2 text-sm text-amber-800">🎤 {voice.error}</div>}
      </div>

      {mission && !mission.completed && <MissionCard
          mission={mission}
          hintLevel={hintLevel}
          settings={settings}
          hideStars={api.studyActive}
          onRestart={() => conversation && void startConversation({ restart: conversation.id })}
          onChip={(h) => setInput((cur) => (/[A-Za-z.,!?]$/.test(cur.trimEnd()) && /^[A-Za-z]/.test(h) ? `${cur.trimEnd()} ${h}` : cur + h))} />}

      {suggestion && conversation && !mission?.completed && (
        <div className="flex shrink-0 items-center gap-2 border-t border-[var(--line)] bg-amber-50 px-3 py-1.5 text-sm sm:px-4">
          <span className="shrink-0">💡 Did you mean:</span>
          <button
            type="button"
            onClick={() => {
              setInput(transcriptFor(suggestion, settings));
              setSuggestion(null);
            }}
            className="jp min-w-0 truncate rounded-full border-[1.5px] border-amber-300 bg-white px-2.5 py-0.5 font-semibold hover:border-amber-500"
            title="Use this sentence"
          >
            {transcriptFor(suggestion, settings)}
          </button>
          <button type="button" onClick={() => setSuggestion(null)} className="ml-auto shrink-0 text-xs text-[var(--muted)]" aria-label="Dismiss">
            ✕
          </button>
        </div>
      )}
      {conversation && !mission?.completed && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
          className="flex shrink-0 items-end gap-2 border-t border-[var(--line)] bg-[#f6f7f9] px-3 py-3 sm:gap-3 sm:px-4"
        >
          <div className="relative min-w-0 flex-1">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void send();
                }
              }}
              rows={1}
              placeholder={listening ? "聞いています… (listening)" : voice.state === "transcribing" ? "…" : "日本語で書いてみよう…"}
              title="Enter to send · Shift+Enter for a new line"
              className="jp block max-h-32 min-h-12 w-full resize-none rounded-[26px] border-[1.5px] border-[var(--outline)] bg-white py-3 pl-5 pr-12 outline-none focus:ring-4 focus:ring-[var(--sky)]/60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="absolute bottom-1.5 right-2 grid h-9 w-9 place-items-center rounded-full text-[var(--muted)] transition enabled:hover:bg-[var(--sky-soft)] enabled:hover:text-[var(--blue)] disabled:opacity-40"
              title="Send"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                <path d="M3.4 20.6 21 12 3.4 3.4l2.4 7.1L15 12l-9.2 1.5z" />
              </svg>
            </button>
          </div>
          <MicButton state={voice.state} level={voice.level} onStart={() => void startMic()} onStop={voice.stop} />
        </form>
      )}
    </>
  );
}

function SakuraIcon() {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny static avatar icon
    <img src="/img/sakura-face.png" alt="Sakura" className="h-9 w-9 shrink-0 rounded-full bg-[var(--accent-soft)] object-cover ring-2 ring-[var(--pink)]" />
  );
}

function TutorBubble({ id, reply, api }: { id: string; reply: TutorReply; api: AppApi }) {
  const { settings } = api;
  const c = reply.correction;
  return (
    <div className="flex items-start gap-2">
      <SakuraIcon />
      <div className="flex max-w-[88%] flex-col gap-2">
        {c.corrected && (
          <div className="rounded-2xl border-[1.5px] border-dashed border-amber-400 bg-amber-50 px-3 py-2 text-sm">
            <div className="mb-0.5 text-xs font-bold text-amber-700">✏️ Correction</div>
            <div className="text-[var(--muted)] line-through">{c.original}</div>
            {reply.correctedRendered ? (
              <div className="font-semibold">
                <JpText {...reply.correctedRendered} settings={settings} size="sm" />
              </div>
            ) : (
              <div className="jp font-semibold">{c.corrected}</div>
            )}
            {c.explanation && (
              <div className="mt-1 text-xs text-[var(--muted)]">
                {reply.explanationRendered ? <MixedText segments={reply.explanationRendered} settings={settings} /> : c.explanation}
              </div>
            )}
          </div>
        )}
        <div className="rounded-2xl rounded-tl-md bg-[var(--bubble-tutor)] px-4 py-2.5">
          <div className="mb-0.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
            Sakura
            <button
              onClick={() => void api.speak(reply.japanese, { id, mood: reply.expression })}
              className={`grid h-5 w-5 place-items-center rounded-full bg-[#8d9bb0] text-white transition hover:bg-[var(--blue)] ${api.speakingId === id ? "animate-pulse !bg-[var(--blue)]" : ""}`}
              title="Play"
            >
              <svg viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor">
                <path d="M4 9h4l5-4v14l-5-4H4z" />
                <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <JpText ruby={reply.ruby} romaji={reply.romaji} settings={settings} />
          {settings.english && reply.english && <p className="mt-1 border-t border-black/5 pt-1 text-sm text-[var(--muted)]">{reply.english}</p>}
          {reply.vocab.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {reply.vocab.map((v, i) => {
                const saved = api.words.some((w) => w.word === v.word);
                return (
                  <button
                    key={v.word}
                    onClick={() => api.saveWord(v)}
                    disabled={saved}
                    title={saved ? "Saved" : "Save to My words"}
                    className={`rounded-full border-[1.5px] px-2.5 py-0.5 text-xs transition ${saved ? "border-[var(--pink)] bg-[var(--accent-soft)]" : "border-white bg-white hover:border-[var(--accent)]"}`}
                  >
                    <span className="jp font-semibold">{v.word}</span>{" "}
                    <span className="text-[var(--muted)]">
                      ({[settings.scriptMode !== "romaji" && v.reading, settings.scriptMode !== "kana" && reply.vocabRomaji?.[i]].filter(Boolean).join(" · ") || v.reading}) {v.meaning}
                    </span>{" "}
                    {saved ? "✓" : "＋"}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        {reply.tip && (
          <div className="rounded-2xl bg-[var(--accent-soft)] px-3 py-2 text-sm">
            <span className="font-semibold">💡 </span>
            {reply.tipRendered ? <MixedText segments={reply.tipRendered} settings={settings} /> : reply.tip}
          </div>
        )}
      </div>
    </div>
  );
}
