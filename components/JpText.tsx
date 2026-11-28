"use client";

import type { Settings } from "@/lib/settings";
import type { RubySegment } from "@/lib/types";

/**
 * Japanese text shown according to the learner's script settings:
 * both = Japanese + romaji, romaji = romaji only, kana = Japanese only;
 * Japanese is pure kana unless "Kanji + furigana" is on.
 */
export default function JpText({
  ruby,
  romaji,
  settings,
  size = "md",
}: {
  ruby: RubySegment[];
  romaji: string;
  settings: Pick<Settings, "scriptMode" | "showKanji">;
  size?: "sm" | "md" | "lg";
}) {
  const showJp = settings.scriptMode !== "romaji";
  const showRomaji = settings.scriptMode !== "kana";
  const jpSize = { sm: "text-base", md: "text-lg", lg: "text-2xl" }[size];
  return (
    <span className="block">
      {showJp && (
        <span className={`jp block ${jpSize} ${settings.showKanji ? "leading-[2.1]" : "leading-relaxed"}`}>
          {settings.showKanji
            ? ruby.map((s, i) =>
                s.reading ? (
                  <ruby key={i}>
                    {s.text}
                    <rt>{s.reading}</rt>
                  </ruby>
                ) : (
                  <span key={i}>{s.text}</span>
                ),
              )
            : ruby.map((s) => s.reading ?? s.text).join("")}
        </span>
      )}
      {showRomaji && romaji && (
        <span className={showJp ? "mt-0.5 block text-sm italic text-[var(--muted)]" : `block ${jpSize} font-medium`}>{romaji}</span>
      )}
    </span>
  );
}
