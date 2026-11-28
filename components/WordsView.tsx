"use client";

import type { AppApi } from "./useApp";
import SpeakButton from "./SpeakButton";

export default function WordsView({ api }: { api: AppApi }) {
  return (
    <div className="scroll-soft min-h-0 flex-1 overflow-y-auto px-4 py-5">
      <div className="mx-auto max-w-2xl space-y-3">
        <h1 className="text-2xl font-extrabold">📒 My words <span className="jp text-base text-[var(--accent)]">たんご</span></h1>
        {api.words.length === 0 && (
          <p className="text-sm text-[var(--muted)]">Tap ＋ on a vocabulary chip in a conversation to save words here.</p>
        )}
        {api.words.map((w) => (
          <div key={w.word} className="flex items-center gap-3 rounded-2xl border-[1.5px] border-[var(--line)] bg-white px-4 py-3 transition hover:border-[var(--pink)]">
            <div className="min-w-0 flex-1">
              <div className="jp text-lg font-medium">
                {w.word} <span className="text-sm text-[var(--muted)]">{w.reading}</span>
              </div>
              <div className="truncate text-sm text-[var(--muted)]">{w.meaning}</div>
            </div>
            <SpeakButton size="sm" playing={api.speakingId === `word-${w.word}`} onClick={() => void api.speak(w.reading || w.word, { id: `word-${w.word}` })} />
            <button onClick={() => api.removeWord(w.word)} className="grid h-7 w-7 place-items-center rounded-full text-[var(--muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]" title="Remove">
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
