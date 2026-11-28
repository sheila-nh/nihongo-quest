"use client";

/** Round speaker button, pulses while its item is playing */
export default function SpeakButton({ playing, onClick, title = "Listen", size = "md" }: { playing: boolean; onClick: () => void; title?: string; size?: "sm" | "md" }) {
  const dim = size === "sm" ? "h-7 w-7" : "h-9 w-9";
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`grid ${dim} shrink-0 place-items-center rounded-full text-white shadow-[0_2px_0_rgb(30_60_110/0.3)] transition hover:brightness-110 ${
        playing ? "animate-pulse bg-[var(--accent)]" : "bg-[var(--blue)]"
      }`}
    >
      <svg viewBox="0 0 24 24" className={size === "sm" ? "h-3.5 w-3.5" : "h-4.5 w-4.5"} fill="currentColor">
        <path d="M4 9h4l5-4v14l-5-4H4z" />
        <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
    </button>
  );
}
