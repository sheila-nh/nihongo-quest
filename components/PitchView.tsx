"use client";

import { useEffect, useRef, useState } from "react";
import type { AppApi } from "./useApp";
import type { Gesture, Pose } from "./avatarMotion";
import { splitLang } from "@/lib/lesson";

/**
 * Pitch mode (/pitch): Sakura presents a scripted pitch with slides beside her, for screen recording. The script is
 * NOT in the repository: it is read at runtime from /pitch/script.json (public/pitch/, gitignored, with its screenshots
 * in public/pitch/img/), because it can quote field-test participants. Each section plays on its own (▶).
 * Pace: the next line's audio is fetched while the current one plays, and lines follow each other with a short gap.
 */
type Line = {
  text: string;
  /** What the voice says when it differs from the text (a respelling, e.g. "Sah-koo-rah" for Sakura) */
  speak?: string;
  gesture?: Gesture;
  pose?: Pose;
  pauseMs?: number;
  /** show the slide's first N items from this line on */
  reveal?: number;
};
type Item = { value?: string; label: string; img?: string };
type Visual = {
  kind: "title" | "stats" | "bullets" | "quote" | "table" | "end" | "phone" | "gallery" | "video";
  heading?: string;
  sub?: string;
  items?: Item[];
  text?: string;
  who?: string;
  rows?: string[][];
  note?: string;
  /** phone: the screenshot */
  img?: string;
  /** video: an animation that plays once from the start when the slide appears (muted; Sakura narrates) */
  src?: string;
};
type Slide = { visual: Visual; lines: Line[] };
type Section = { id: string; title: string; slides: Slide[] };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** The English voice says "Shakira" for Sakura: respell her name for the voice only (the text stays) */
const spoken = (l: { text: string; speak?: string }) => (l.speak ?? l.text).replace(/\bSakura\b/g, "Sah-koo-rah");
/** Timing log for checking the pace against an animation (window.__pitchLog in the browser console) */
function logLine(kind: "start" | "end", text: string) {
  const w = window as unknown as { __pitchLog?: [number, string, string][] };
  (w.__pitchLog ??= []).push([Math.round(performance.now()), kind, text]);
}
const nowMs = () => performance.now();
const GAP_MS = 120;

export default function PitchView({ api }: { api: AppApi }) {
  const [script, setScript] = useState<Section[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sectionIdx, setSectionIdx] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [shown, setShown] = useState(99);
  const [playing, setPlaying] = useState(false);
  const run = useRef(0);
  const apiRef = useRef(api);
  useEffect(() => {
    apiRef.current = api;
  });

  useEffect(() => {
    fetch("/pitch/script.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`No pitch script (${r.status})`))))
      .then((d: { sections: Section[] }) => setScript(d.sections))
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
    return () => {
      // eslint-disable-next-line react-hooks/exhaustive-deps -- bumping the run counter on purpose: stops a running section
      run.current++;
      apiRef.current.stopSpeaking();
      apiRef.current.setPose("idle");
    };
  }, []);

  const stop = () => {
    run.current++;
    api.stopSpeaking();
    api.setPose("idle");
    setPlaying(false);
  };

  const play = async (idx: number) => {
    if (!script) return;
    const my = ++run.current;
    setSectionIdx(idx);
    setPlaying(true);
    const sec = script[idx];
    // Every line of the section in order, so the next one can be fetched while the current one plays
    const flat = sec.slides.flatMap((sl, s) => sl.lines.map((line) => ({ s, line })));
    const prefetch = (i: number) => {
      const next = flat[i];
      if (next) for (const part of splitLang(spoken(next.line))) apiRef.current.prefetchSpeech(part.text, part.lang);
    };
    prefetch(0);
    let currentSlide = -1;
    for (let i = 0; i < flat.length; i++) {
      if (run.current !== my) return;
      const { s, line } = flat[i];
      if (s !== currentSlide) {
        currentSlide = s;
        setSlideIdx(s);
        // Items appear with the lines unless the slide's lines never say when
        setShown(sec.slides[s].lines.some((l) => l.reveal !== undefined) ? 0 : 99);
      }
      if (line.reveal !== undefined) setShown(line.reveal);
      prefetch(i + 1);
      const a = apiRef.current;
      if (line.pose) a.setPose(line.pose);
      if (line.gesture) a.gesture(line.gesture);
      a.say(line.text);
      logLine("start", line.text);
      // English and Japanese runs each in their own voice (Kokoro / VOICEVOX locally)
      for (const part of splitLang(spoken(line))) {
        if (run.current !== my) return;
        await a.speak(part.text, { lang: part.lang });
      }
      logLine("end", line.text);
      await sleep(line.pauseMs ?? GAP_MS);
    }
    if (run.current === my) {
      apiRef.current.setPose("idle");
      setPlaying(false);
    }
  };

  // Capture mode (/pitch?capture=<section>): for recording the moving Sakura to composite into the Processing scenes.
  // No slides, buttons or speech bubble; window.__startCapture() speaks the section's lines at the exact start times of
  // the narration track (public/pitch/timeline.json), so the recorded lip-sync and gestures match the final audio.
  const capture = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("capture") : null;
  useEffect(() => {
    if (!capture || !script) return;
    const w = window as unknown as { __startCapture?: () => Promise<void>; __captureT0?: number; __captureDone?: boolean };
    w.__startCapture = async () => {
      const timeline = (await (await fetch("/pitch/timeline.json", { cache: "no-store" })).json()) as Record<string, { lines: { start: number }[] }>;
      const sec = script.find((x) => x.id === capture)!;
      const lines = sec.slides.flatMap((sl) => sl.lines);
      const starts = timeline[capture].lines.map((l) => l.start);
      // Fetch every line's audio first, so playback starts on time
      for (const line of lines) for (const part of splitLang(spoken(line))) apiRef.current.prefetchSpeech(part.text, part.lang);
      await sleep(4000);
      apiRef.current.say(null); // no speech bubble in the recording
      const t0 = nowMs();
      w.__captureT0 = Date.now();
      for (let i = 0; i < lines.length; i++) {
        const wait = t0 + starts[i] * 1000 - nowMs();
        if (wait > 0) await sleep(wait);
        const a = apiRef.current;
        if (lines[i].pose) a.setPose(lines[i].pose!);
        if (lines[i].gesture) a.gesture(lines[i].gesture!);
        for (const part of splitLang(spoken(lines[i]))) await a.speak(part.text, { lang: part.lang });
      }
      await sleep(1500);
      apiRef.current.setPose("idle");
      w.__captureDone = true;
    };
  }, [capture, script]);
  if (capture) return <div className="flex-1" />;

  if (error) return <p className="p-4 text-sm text-[var(--muted)]">{error}. Put the script in public/pitch/script.json.</p>;
  if (!script) return <p className="p-4 text-sm text-[var(--muted)]">Loading…</p>;
  const slide = script[sectionIdx]?.slides[slideIdx];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 sm:p-5">
      {/* Controls: hidden while playing, so the recording shows only Sakura and the slide */}
      {!playing ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {script.map((sec, i) => (
            <button key={sec.id} onClick={() => void play(i)} className={`btn ${i === sectionIdx ? "btn-pink" : ""}`}>
              ▶ {sec.title}
            </button>
          ))}
        </div>
      ) : (
        <button onClick={stop} className="fixed bottom-2 right-2 z-50 rounded-full bg-black/10 px-2 py-0.5 text-[10px] text-black/40 hover:text-black" title="Stop">
          ■
        </button>
      )}
      <div className="flex min-h-0 flex-1 items-center justify-center">{slide && <SlideCard key={`${sectionIdx}-${slideIdx}`} v={slide.visual} shown={shown} />}</div>
    </div>
  );
}

/** A number that counts up from 0 when the slide appears ("3.8 M", "300,000+", "12") */
function CountUp({ value }: { value: string }) {
  const m = value.match(/^([^\d]*)([\d,.]+)(.*)$/);
  const target = m ? Number(m[2].replace(/,/g, "")) : NaN;
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!Number.isFinite(target)) return;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 900);
      setN(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  if (!m || !Number.isFinite(target)) return <>{value}</>;
  const decimals = (m[2].split(".")[1] ?? "").length;
  const shownN = n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <>
      {m[1]}
      {shownN}
      {m[3]}
    </>
  );
}

const appear = (on: boolean) => `transition-all duration-500 ${on ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`;

function SlideCard({ v, shown }: { v: Visual; shown: number }) {
  const box = "pop w-full max-w-3xl rounded-3xl border-[1.5px] border-[var(--pink)] bg-gradient-to-b from-white to-[var(--accent-soft)] p-6 shadow-sm sm:p-8";
  const items = v.items ?? [];
  if (v.kind === "video") {
    return (
      <div className="pop w-full max-w-5xl overflow-hidden rounded-3xl border-[1.5px] border-[var(--pink)] shadow-xl">
        <video src={v.src} autoPlay muted playsInline className="block h-auto w-full" />
      </div>
    );
  }
  if (v.kind === "phone") {
    return (
      <div className="pop flex w-full max-w-4xl items-center gap-8">
        {/* The app screenshot in a phone frame */}
        <div className="relative shrink-0 rounded-[2.4rem] border-[6px] border-[#3d2b26] bg-[#3d2b26] shadow-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element -- local screenshot */}
          <img src={v.img} alt="" className="h-[68vh] max-h-[620px] w-auto rounded-[1.9rem]" />
        </div>
        <div className="min-w-0 flex-1">
          {v.heading && <p className="jp text-3xl font-extrabold text-[var(--accent)]">{v.heading}</p>}
          <ul className="mt-5 space-y-3">
            {items.map((it, i) => (
              <li key={it.label} className={`flex items-start gap-3 rounded-2xl bg-white/95 px-4 py-3 text-xl shadow-sm ${appear(i < shown)}`}>
                {it.value && <span className="jp shrink-0">{it.value}</span>}
                <span className="jp">{it.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
  if (v.kind === "gallery") {
    return (
      <div className={box}>
        {v.heading && <p className="text-center text-3xl font-extrabold">{v.heading}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          {items.map((it, i) => (
            <div key={it.label} className={`w-28 text-center ${appear(i < shown)}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static artwork */}
              <img src={it.img} alt="" className="mx-auto h-24 w-24 drop-shadow-[0_6px_10px_rgb(91_67_57/0.3)]" />
              <p className="mt-1 text-sm font-semibold">{it.label}</p>
            </div>
          ))}
        </div>
        {v.note && <p className="mt-4 text-center text-sm text-[var(--muted)]">{v.note}</p>}
      </div>
    );
  }
  if (v.kind === "title" || v.kind === "end") {
    return (
      <div className={`${box} text-center`}>
        {v.kind === "title" && (
          // eslint-disable-next-line @next/next/no-img-element -- static logo
          <img src="/img/logo.png" alt="Nihongo Quest" className="mx-auto h-32 w-auto" />
        )}
        {v.heading && <p className="jp mt-2 text-4xl font-extrabold text-[var(--accent)]">{v.heading}</p>}
        {v.sub && <p className="mt-2 text-xl">{v.sub}</p>}
        {v.note && <p className="mt-5 text-xs text-[var(--muted)]">{v.note}</p>}
      </div>
    );
  }
  if (v.kind === "stats") {
    return (
      <div className={box}>
        {v.heading && <p className="text-center text-3xl font-extrabold">{v.heading}</p>}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {items.map((it, i) => (
            <div key={it.label} className={`rounded-2xl bg-white/95 p-5 text-center shadow-sm ${appear(i < shown)}`}>
              <p className="jp text-4xl font-extrabold text-[var(--accent)]">{i < shown ? <CountUp value={it.value ?? ""} /> : it.value}</p>
              <p className="mt-1 text-base text-[var(--muted)]">{it.label}</p>
            </div>
          ))}
        </div>
        {v.note && <p className="mt-3 text-center text-xs text-[var(--muted)]">{v.note}</p>}
      </div>
    );
  }
  if (v.kind === "bullets") {
    return (
      <div className={box}>
        {v.heading && <p className="text-3xl font-extrabold">{v.heading}</p>}
        <ul className="mt-5 space-y-3">
          {items.map((it, i) => (
            <li key={it.label} className={`flex items-center gap-4 rounded-2xl bg-white/95 px-5 py-4 text-xl shadow-sm ${appear(i < shown)}`}>
              {it.img ? (
                // eslint-disable-next-line @next/next/no-img-element -- static artwork
                <img src={it.img} alt="" className="h-12 w-12 shrink-0" />
              ) : (
                it.value && <span className="jp shrink-0 text-2xl">{it.value}</span>
              )}
              <span className="jp">{it.label}</span>
            </li>
          ))}
        </ul>
        {v.note && <p className="mt-3 text-xs text-[var(--muted)]">{v.note}</p>}
      </div>
    );
  }
  if (v.kind === "quote") {
    return (
      <div className={box}>
        {v.heading && <p className="text-sm font-bold uppercase tracking-wide text-[var(--accent)]">{v.heading}</p>}
        <p className="jp mt-3 text-3xl font-semibold leading-snug">“{v.text}”</p>
        {v.who && <p className="mt-4 text-right text-lg text-[var(--muted)]">— {v.who}</p>}
      </div>
    );
  }
  return (
    <div className={box}>
      {v.heading && <p className="text-3xl font-extrabold">{v.heading}</p>}
      <table className="mt-5 w-full overflow-hidden rounded-2xl bg-white/95 text-left text-lg">
        <tbody>
          {v.rows?.map((r, i) => (
            <tr key={i} className={`${i % 2 ? "bg-[var(--accent-soft)]/50" : ""} ${appear(i < shown)}`}>
              {r.map((c, j) => (
                <td key={j} className={`jp px-4 py-3 ${j === r.length - 1 ? "text-right font-bold text-[var(--accent)]" : ""}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {v.note && <p className="mt-3 text-xs text-[var(--muted)]">{v.note}</p>}
    </div>
  );
}
