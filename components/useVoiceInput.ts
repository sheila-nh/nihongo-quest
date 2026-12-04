"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MatchResult } from "@/lib/match";
import type { Pose } from "./Avatar";

export type VoiceState = "idle" | "listening" | "transcribing";
export type Suggestion = { text: string; kana: string; romaji: string; score: number };
export type VoiceResult = { text: string; kana: string; romaji: string; match: MatchResult | null; suggestion: Suggestion | null };

/** The transcript as the learner reads it: romaji when romaji is on, kana without furigana, kanji with furigana */
export function transcriptFor(r: Pick<VoiceResult, "text" | "kana" | "romaji">, s: { scriptMode: string; showKanji: boolean }): string {
  if (s.scriptMode !== "kana" && r.romaji) return r.romaji;
  if (!s.showKanji && r.kana) return r.kana;
  return r.text;
}

const SILENCE_MS = 1600; // stop this long after the learner stops talking (learners pause mid-sentence)
const NO_SPEECH_MS = 6000; // give up if nothing is said
const MAX_MS = 15000;
/** Keep the microphone open this long after a recording, so the next tap starts instantly (opening it takes ~0.5–1 s) */
const KEEP_MIC_MS = 60_000;
/** After Sakura is told to stop, let her audio die away before recording (or the mic catches her voice) */
const AFTER_SPEECH_MS = 200;

const MIC = { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } };
let warmStream: MediaStream | null = null;
let releaseTimer: ReturnType<typeof setTimeout> | null = null;
async function openMic(): Promise<MediaStream> {
  if (releaseTimer) clearTimeout(releaseTimer);
  releaseTimer = null;
  if (warmStream?.getAudioTracks().some((t) => t.readyState === "live")) return warmStream;
  warmStream = await navigator.mediaDevices.getUserMedia(MIC);
  return warmStream;
}
function releaseMicLater() {
  if (releaseTimer) clearTimeout(releaseTimer);
  releaseTimer = setTimeout(() => {
    warmStream?.getTracks().forEach((t) => t.stop());
    warmStream = null;
    releaseTimer = null;
  }, KEEP_MIC_MS);
}

/**
 * Tap-to-talk recording with automatic stop (simple volume-based voice detection),
 * then transcription on the server (/api/stt: ElevenLabs Scribe or Kotoba-Whisper). The mic stream is reused for a minute.
 */
export function useVoiceInput(setPose?: (p: Pose) => void) {
  const poseRef = useRef(setPose);
  useEffect(() => {
    poseRef.current = setPose;
  });
  const [state, setState] = useState<VoiceState>("idle");
  const [level, setLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    // Reset on (re)mount: React dev mode mounts, unmounts and mounts again
    cancelledRef.current = false;
    return () => {
      cancelledRef.current = true;
      stopRef.current?.();
    };
  }, []);

  /** Stop listening early (the recording is still transcribed) */
  const stop = useCallback(() => stopRef.current?.(), []);

  const record = useCallback(async (opts: { prompt?: string; target?: string; suggest?: string[]; url?: string; fields?: Record<string, string>; acceptEmpty?: boolean } = {}): Promise<VoiceResult | null> => {
    if (stopRef.current) return null;
    setError(null);
    let stream: MediaStream;
    try {
      [stream] = await Promise.all([openMic(), new Promise((r) => setTimeout(r, AFTER_SPEECH_MS))]);
    } catch {
      setError("Microphone not available. Allow mic access in the browser (or use ⌨️ typing).");
      return null;
    }
    const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);

    // Volume meter for voice detection + the button's level ring
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const buf = new Float32Array(analyser.fftSize);

    let t0 = performance.now();
    // Room noise = the quietest level heard at the start (not the loudest: the learner may already be talking)
    let floor = Infinity;
    let heardSpeech = false;
    let lastVoice = 0;
    let lastUi = 0;

    const done = new Promise<void>((resolve) => {
      rec.onstop = () => resolve();
    });
    const finish = () => {
      if (rec.state !== "inactive") rec.stop();
    };
    stopRef.current = finish;

    const tick = () => {
      analyser.getFloatTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      const rms = Math.sqrt(sum / buf.length);
      const now = performance.now() - t0;
      if (now < 600) floor = Math.min(floor, rms);
      const threshold = Math.max(0.02, Math.min(0.06, (Number.isFinite(floor) ? floor : 0.01) * 2.5));
      if (rms > threshold) {
        heardSpeech = true;
        lastVoice = now;
      }
      if (now - lastUi > 60) {
        setLevel(Math.min(1, rms / (threshold * 3)));
        lastUi = now;
      }
      if ((heardSpeech && now - lastVoice > SILENCE_MS) || (!heardSpeech && now > NO_SPEECH_MS) || now > MAX_MS) finish();
    };

    // "Listening" (and the timers) only once the recorder is really capturing
    const started = new Promise<void>((resolve) => {
      rec.onstart = () => resolve();
      setTimeout(resolve, 500);
    });
    rec.start(250);
    await started;
    t0 = performance.now();
    setState("listening");
    poseRef.current?.("listening"); // Sakura leans in and nods while the learner speaks
    // A timer, not requestAnimationFrame: rAF pauses in background tabs and the recording would never stop
    const timer = setInterval(tick, 50);
    await done;
    clearInterval(timer);
    releaseMicLater(); // the stream stays open briefly for the next tap
    void ctx.close();
    stopRef.current = null;
    setLevel(0);
    poseRef.current?.("idle");

    if (cancelledRef.current) return null;
    if (!heardSpeech) {
      setState("idle");
      setError("I didn't hear anything — tap the mic and speak a bit louder.");
      return null;
    }
    setState("transcribing");
    try {
      const form = new FormData();
      form.append("audio", new Blob(chunks, { type: rec.mimeType || "audio/webm" }), "speech");
      if (opts.prompt) form.append("prompt", opts.prompt);
      if (opts.target) form.append("target", opts.target);
      if (opts.suggest?.length) form.append("suggest", JSON.stringify(opts.suggest));
      // Study tests post the recording to their own endpoint (it is stored there) with extra fields
      for (const [k, v] of Object.entries(opts.fields ?? {})) form.append(k, v);
      const res = await fetch(opts.url ?? "/api/stt", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
      if (!data.text && !opts.acceptEmpty) {
        setError("I couldn't catch that — please try again.");
        return null;
      }
      return {
        text: data.text as string,
        kana: (data.kana as string) || (data.text as string),
        romaji: (data.romaji as string) || "",
        match: (data.match as MatchResult | null) ?? null,
        suggestion: (data.suggestion as Suggestion | null) ?? null,
      };
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return null;
    } finally {
      if (!cancelledRef.current) setState("idle");
    }
  }, []);

  return { state, level, error, record, stop, setError };
}
