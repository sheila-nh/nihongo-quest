"use client";

/**
 * Plays tutor speech and reports mouth openness (0..1) every animation frame for lip-sync.
 * Primary path: server TTS (/api/tts) → Web Audio analyser (real volume-driven lip-sync).
 * Fallback: browser speechSynthesis with a simulated mouth (no audio data is exposed there).
 */
export type SpeakOpts = { slow?: boolean; lang?: "ja" | "en" };
/** Hanna-Barbera mouth shape (Rhubarb): A closed, B teeth, C open, D wide, E round, F pucker, G F/V, H L, X rest */
export type MouthShape = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "X";
type Cue = { start: number; end: number; value: MouthShape };
type Fetched = { bytes: ArrayBuffer; cues: Cue[] | null };

/** The mouth leads the sound slightly — looks more natural than exact sync */
const VISUAL_LEAD = 0.03;

/** Something else that performs the audio, e.g. the Perxona avatar (it does its own lip-sync) */
export type SpeechSink = { ready: () => boolean; speak: (audio: ArrayBuffer, text: string) => Promise<void>; stop: () => void };

export class SpeechPlayer {
  private ctx: AudioContext | null = null;
  private sink: SpeechSink | null = null;
  /** Audio fetched ahead of time (e.g. the next line of a lesson), keyed by lang|slow|text */
  private cache = new Map<string, Promise<Fetched>>();
  private source: AudioBufferSourceNode | null = null;
  private raf = 0;
  private token = 0;

  constructor(
    private onMouth: (open: number) => void,
    /** Timed mouth shape while speaking (null = no cues / finished) */
    private onShape: (shape: MouthShape | null) => void = () => {},
  ) {}

  /** Route speech to another performer (null = play here with our own lip-sync) */
  setSink(sink: SpeechSink | null) {
    this.sink = sink;
  }

  /** Must be called from a user gesture once, so browsers allow audio playback */
  unlock() {
    if (!this.ctx) this.ctx = new AudioContext();
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  stop() {
    this.token++;
    this.sink?.stop();
    cancelAnimationFrame(this.raf);
    try {
      this.source?.stop();
    } catch {
      /* already stopped */
    }
    this.source = null;
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    this.onMouth(0);
    this.onShape(null);
  }

  private key = (text: string, opts: SpeakOpts) => `${opts.lang ?? "ja"}|${opts.slow ? 1 : 0}|${text}`;

  private fetchAudio(text: string, opts: SpeakOpts): Promise<Fetched> {
    return fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, slow: opts.slow, lang: opts.lang ?? "ja", cues: true }),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`TTS ${res.status}`);
        return res.json() as Promise<{ audio: string; cues: Cue[] | null }>;
      })
      .then(({ audio, cues }) => {
        const bin = atob(audio);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return { bytes: bytes.buffer, cues };
      });
  }

  /** Start fetching audio now so a later speak() of the same text plays without delay */
  prefetch(text: string, opts: SpeakOpts = {}) {
    const k = this.key(text, opts);
    if (this.cache.has(k)) return;
    if (this.cache.size > 30) this.cache.delete(this.cache.keys().next().value!);
    const p = this.fetchAudio(text, opts);
    p.catch(() => this.cache.delete(k));
    this.cache.set(k, p);
  }

  async speak(text: string, opts: SpeakOpts = {}): Promise<void> {
    this.stop();
    const token = this.token;
    try {
      const k = this.key(text, opts);
      const cached = this.cache.get(k);
      this.cache.delete(k);
      const { bytes, cues } = await (cached ?? this.fetchAudio(text, opts));
      if (token !== this.token) return;
      if (this.sink?.ready()) {
        // A copy: the performer may take ownership of (detach) the buffer it is given
        await this.sink.speak(bytes.slice(0), text);
        return;
      }
      this.unlock();
      const ctx = this.ctx!;
      const buffer = await ctx.decodeAudioData(bytes);
      if (token !== this.token) return;
      await this.playBuffer(ctx, buffer, token, cues);
    } catch (err) {
      if (token !== this.token) return;
      console.warn("Server TTS unavailable, using browser voice:", err);
      await this.speakBrowser(text, token, opts);
    }
  }

  private playBuffer(ctx: AudioContext, buffer: AudioBuffer, token: number, cues: Cue[] | null = null) {
    return new Promise<void>((resolve) => {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      this.source = src;
      const data = new Float32Array(analyser.fftSize);
      let smooth = 0;
      let startAt = 0;
      let cueIdx = 0;
      let lastShape: MouthShape | null = null;
      const loop = () => {
        if (token !== this.token) return;
        if (cues?.length) {
          // Timed mouth shape for the current playback position
          const t = ctx.currentTime - startAt + VISUAL_LEAD;
          while (cueIdx < cues.length - 1 && t >= cues[cueIdx].end) cueIdx++;
          const shape = t >= cues[cueIdx].start ? cues[cueIdx].value : "X";
          if (shape !== lastShape) this.onShape((lastShape = shape));
        }
        analyser.getFloatTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
        const rms = Math.sqrt(sum / data.length);
        const target = Math.min(1, Math.max(0, (rms - 0.01) * 7));
        smooth += (target - smooth) * 0.5;
        this.onMouth(smooth);
        this.raf = requestAnimationFrame(loop);
      };
      src.onended = () => {
        if (token === this.token) {
          cancelAnimationFrame(this.raf);
          this.onMouth(0);
          this.onShape(null);
        }
        resolve();
      };
      src.start();
      startAt = ctx.currentTime;
      loop();
    });
  }

  private speakBrowser(text: string, token: number, { slow, lang = "ja" }: SpeakOpts) {
    return new Promise<void>((resolve) => {
      if (typeof speechSynthesis === "undefined") return resolve();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === "en" ? "en-US" : "ja-JP";
      u.rate = slow ? 0.7 : 1;
      const voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith(lang));
      if (voice) u.voice = voice;
      let speaking = true;
      const t0 = performance.now();
      const loop = () => {
        if (!speaking || token !== this.token) return;
        const t = (performance.now() - t0) / 1000;
        this.onMouth(0.35 + 0.3 * Math.abs(Math.sin(t * 11)) * Math.abs(Math.sin(t * 3.3)));
        this.raf = requestAnimationFrame(loop);
      };
      u.onend = u.onerror = () => {
        speaking = false;
        if (token === this.token) this.onMouth(0);
        resolve();
      };
      speechSynthesis.speak(u);
      loop();
    });
  }
}
