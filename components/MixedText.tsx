"use client";

import type { MixedSegment } from "@/lib/phraseTypes";
import type { Settings } from "@/lib/settings";
import type { RubySegment } from "@/lib/types";

type ScriptSettings = Pick<Settings, "scriptMode" | "showKanji">;

/** Japanese as the learner's settings want it: kanji with furigana, or kana only */
export function Kana({ ruby, settings }: { ruby: RubySegment[]; settings: ScriptSettings }) {
  if (!settings.showKanji) return <>{ruby.map((s) => s.reading ?? s.text).join("")}</>;
  return (
    <>
      {ruby.map((s, i) =>
        s.reading ? (
          <ruby key={i}>
            {s.text}
            <rt>{s.reading}</rt>
          </ruby>
        ) : (
          <span key={i}>{s.text}</span>
        ),
      )}
    </>
  );
}

/**
 * English text with Japanese words inside (pattern notes): each Japanese word is followed by its romaji,
 * e.g. "thing + お願い (onegai)". Romaji-only mode shows just the romaji; kana mode just the Japanese.
 */
export default function MixedText({ segments, settings }: { segments: MixedSegment[]; settings: ScriptSettings }) {
  const showJp = settings.scriptMode !== "romaji";
  const showRomaji = settings.scriptMode !== "kana";
  return (
    <>
      {segments.map((s, i) =>
        "text" in s ? (
          <span key={i}>{s.text}</span>
        ) : (
          <span key={i} className="whitespace-nowrap">
            {showJp && (
              <span className={`jp font-semibold text-[var(--fg)] ${settings.showKanji ? "leading-[2.1]" : ""}`}>
                <Kana ruby={s.ja.ruby} settings={settings} />
              </span>
            )}
            {showRomaji && s.ja.romaji && (showJp ? <i className="ml-1">({s.ja.romaji})</i> : <i className="font-semibold text-[var(--fg)]">{s.ja.romaji}</i>)}
          </span>
        ),
      )}
    </>
  );
}
