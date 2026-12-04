"use client";

import type { MissionDTO } from "@/lib/missionTypes";
import type { Rendered } from "@/lib/phraseTypes";
import type { Settings } from "@/lib/settings";
import { Kana } from "./MixedText";

type ScriptSettings = Pick<Settings, "scriptMode" | "showKanji">;

/**
 * What a tapped chip adds to the input, in the same script as a mic transcript (transcriptFor): romaji whenever
 * romaji is shown, otherwise kana (no furigana) or the text as written. A leading 〜 / ~ placeholder is dropped.
 */
const chipText = (raw: string, r: Rendered | undefined, s: ScriptSettings) => {
  const text = !r ? raw : s.scriptMode !== "kana" && r.romaji ? r.romaji : s.showKanji ? raw : r.ruby.map((x) => x.reading ?? x.text).join("");
  return text.replace(/^[〜~]\s*/, "");
};

/** Japanese in the learner's script: kana or kanji+furigana, with romaji (or romaji only) */
function Jp({ r, raw, settings, strong }: { r?: Rendered; raw: string; settings: ScriptSettings; strong?: boolean }) {
  if (!r) return <span className="jp">{raw}</span>;
  const showJp = settings.scriptMode !== "romaji";
  const showRomaji = settings.scriptMode !== "kana" && !!r.romaji;
  return (
    <span className="inline-flex flex-col items-start leading-tight">
      {showJp && (
        <span className={`jp ${strong ? "font-semibold" : ""} ${settings.showKanji ? "leading-[2]" : ""}`}>
          <Kana ruby={r.ruby} settings={settings} />
        </span>
      )}
      {showRomaji && <i className={showJp ? "text-[11px] text-[var(--muted)]" : strong ? "font-semibold" : ""}>{r.romaji}</i>}
    </span>
  );
}

/** Seconds without an answer before the word chips / the example sentence appear */
export const HINT_CHIPS_AFTER = 9;
export const HINT_EXAMPLE_AFTER = 19;

function Dots({ mission }: { mission: MissionDTO }) {
  return (
    <span className="flex items-center gap-1" aria-label={`Step ${Math.min(mission.stepIndex + 1, mission.total)} of ${mission.total}`}>
      {mission.done.map((d, i) => (
        <span
          key={i}
          className={`h-2.5 w-2.5 rounded-full border-[1.5px] ${d ? "border-[var(--pink)] bg-[var(--pink)]" : i === mission.stepIndex ? "border-[var(--blue)] bg-[var(--sky)]" : "border-[var(--outline)]/40 bg-white"}`}
        />
      ))}
    </span>
  );
}

export function Stars({ done, total, className = "" }: { done: number; total: number; className?: string }) {
  return (
    <span className={`whitespace-nowrap tracking-tight ${className}`} title={`${done} of ${total} scenarios completed`}>
      {"★".repeat(done)}
      <span className="opacity-30">{"★".repeat(Math.max(0, total - done))}</span>
    </span>
  );
}

/** Above the input: the scenario, progress dots, the current goal and the hints as they unlock */
export function MissionCard({
  mission,
  hintLevel,
  settings,
  onChip,
  onRestart,
  hideStars = false,
}: {
  mission: MissionDTO;
  hintLevel: number;
  settings: ScriptSettings;
  onChip: (text: string) => void;
  /** Start this same scenario again from step 1 */
  onRestart?: () => void;
  /** Study mode: one fixed scenario per pattern, so no "1/3" stars */
  hideStars?: boolean;
}) {
  const step = mission.step;
  if (!step) return null;
  return (
    // Shrinks to the space left (own scroll, min-h-0): on phones the hints must never push the answer box off the screen
    <div className="scroll-soft max-h-[32dvh] min-h-0 overflow-y-auto overscroll-contain border-t border-[var(--line)] bg-white/80 px-3 pb-2 pt-2.5 sm:max-h-[40dvh] sm:px-4">
      <div className="flex items-center gap-2 text-xs">
        <b className="truncate">🎯 {mission.title}</b>
        <span className="hidden truncate text-[var(--muted)] sm:inline">· Sakura: {mission.sakuraRole}</span>
        <span className="ml-auto flex shrink-0 items-center gap-2">
          <Dots mission={mission} />
          {onRestart && mission.stepIndex > 0 && (
            <button type="button" onClick={onRestart} className="rounded-full px-1.5 text-[var(--muted)] transition hover:bg-[var(--sky-soft)] hover:text-[var(--fg)]" title="Restart this scenario from the beginning">
              ↻<span className="hidden sm:inline"> Restart</span>
            </button>
          )}
          {!hideStars && <Stars {...mission.stars} className="text-[var(--accent)]" />}
        </span>
      </div>
      {mission.stepIndex === 0 && <p className={`mt-1 text-xs text-[var(--muted)] ${hintLevel >= 2 ? "hidden sm:block" : ""}`}>{mission.scene}</p>}
      <p className="mt-1 text-sm font-semibold">
        {mission.retry && <span className="text-amber-600">Try again: </span>}
        {step.goal}
      </p>
      {hintLevel >= 2 && (
        <div className="scroll-soft -mx-3 mt-1.5 flex gap-1.5 overflow-x-auto px-3 pb-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {step.hints.map((h, i) => (
            <button
              key={h}
              type="button"
              onClick={() => onChip(chipText(h, step.hintsRendered?.[i], settings))}
              className="shrink-0 rounded-2xl border-[1.5px] border-[var(--sky)] bg-[var(--sky-soft)] px-2.5 py-0.5 text-left text-sm transition hover:border-[var(--blue)]"
              title="Add to your answer"
            >
              <Jp r={step.hintsRendered?.[i]} raw={h} settings={settings} />
            </button>
          ))}
        </div>
      )}
      {hintLevel >= 3 && (
        <div className="mt-1.5 flex flex-wrap items-start gap-x-2 text-sm">
          <span className="text-[var(--muted)]">💡 You could say:</span>
          <Jp r={step.exampleRendered} raw={step.example.ja} settings={settings} strong />
          <span className="text-xs text-[var(--muted)]">({step.example.en})</span>
        </div>
      )}
    </div>
  );
}

/** At the end of the chat when every step is done */
export function MissionResult({
  mission,
  onAgain,
  againLabel,
  onRestart,
  settings,
  hideStars = false,
  note,
  restartLabel = "↻ Play this one again",
}: {
  mission: MissionDTO;
  onAgain: () => void;
  againLabel: string;
  /** Play this same scenario again */
  onRestart?: () => void;
  settings: ScriptSettings;
  /** Study mode: one fixed scenario per pattern, so no "1/3" stars */
  hideStars?: boolean;
  /** Line above the buttons (study mode: what comes next) */
  note?: string;
  restartLabel?: string;
}) {
  const steps = mission.summary ?? [];
  return (
    <div className="mx-auto max-w-lg rounded-3xl border-[1.5px] border-[var(--pink)] bg-white p-4 shadow-sm">
      <div className="text-center">
        <p className="text-3xl">🎉</p>
        <p className="jp text-xl font-extrabold text-[var(--accent)]">できました！</p>
        <p className="text-sm text-[var(--muted)]">
          “{mission.title}” complete
          {!hideStars && (
            <>
              {" "}
              · <Stars {...mission.stars} className="text-base text-[var(--accent)]" /> {mission.stars.done}/{mission.stars.total}
            </>
          )}
        </p>
      </div>
      <ol className="mt-3 space-y-2 text-sm">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-2">
            <span className="w-5 shrink-0 text-center">{s.skipped ? "↷" : s.assisted ? "💡" : "✓"}</span>
            <div className="min-w-0">
              <div className="text-xs text-[var(--muted)]">{s.goal}</div>
              {s.skipped ? (
                <div className="text-xs italic text-[var(--muted)]">You already said this earlier 👍</div>
              ) : (
                <>
                  {s.answer && <div className="jp">{s.answer}</div>}
                  {s.corrected && (
                    <div className="flex items-start gap-1 text-xs text-amber-700">
                      ✏️ <Jp r={s.correctedRendered ?? undefined} raw={s.corrected} settings={settings} />
                    </div>
                  )}
                  {s.assisted && <div className="text-xs text-[var(--muted)]">Sakura helped with this one</div>}
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
      {note && <p className="mt-3 text-center text-sm text-[var(--muted)]">{note}</p>}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {onRestart && (
          <button onClick={onRestart} className="btn">
            {restartLabel}
          </button>
        )}
        <button onClick={onAgain} className="btn-primary btn-pink">
          {againLabel}
        </button>
      </div>
    </div>
  );
}
