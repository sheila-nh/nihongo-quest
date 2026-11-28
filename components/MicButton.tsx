"use client";

import type { VoiceState } from "./useVoiceInput";

/** Round mic button: blue at rest, pink with a level ring while listening, spinner while transcribing */
export default function MicButton({
  state,
  level,
  onStart,
  onStop,
  size = "md",
  label,
  title = "Speak in Japanese",
}: {
  state: VoiceState;
  level: number;
  onStart: () => void;
  onStop: () => void;
  size?: "sm" | "md" | "lg";
  label?: string;
  title?: string;
}) {
  const dim = { sm: "h-9 w-9", md: "h-12 w-12", lg: "h-16 w-16" }[size];
  const icon = { sm: "h-4 w-4", md: "h-6 w-6", lg: "h-8 w-8" }[size];
  const listening = state === "listening";
  const busy = state === "transcribing";
  return (
    <button
      type="button"
      onClick={listening ? onStop : busy ? undefined : onStart}
      disabled={busy}
      title={listening ? "Listening… tap to stop" : busy ? "Listening done — reading what you said…" : title}
      className={`group inline-flex shrink-0 items-center gap-3 ${label ? "rounded-full pr-5" : ""} ${
        label ? (listening ? "bg-[var(--accent-soft)]" : "bg-[var(--sky-soft)]") : ""
      } transition disabled:cursor-wait`}
    >
      <span className="relative grid place-items-center">
        {listening && (
          <span
            className="absolute inset-0 rounded-full bg-[var(--accent)]/30 transition-transform duration-75"
            style={{ transform: `scale(${1.15 + level * 0.6})` }}
          />
        )}
        <span
          className={`relative grid ${dim} place-items-center rounded-full text-white shadow-[0_3px_0_rgb(30_60_110/0.35)] transition hover:brightness-110 ${
            listening ? "bg-[var(--accent)]" : "bg-[var(--blue)]"
          }`}
        >
          {busy ? (
            <span className={`${icon} animate-spin rounded-full border-[3px] border-white/40 border-t-white`} />
          ) : listening ? (
            <span className={`${size === "sm" ? "h-3 w-3" : "h-4 w-4"} rounded-[3px] bg-white`} />
          ) : (
            <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
              <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
            </svg>
          )}
        </span>
      </span>
      {label && (
        <span className="text-sm font-bold">{listening ? "Listening… (tap to stop)" : busy ? "Checking…" : label}</span>
      )}
    </button>
  );
}
