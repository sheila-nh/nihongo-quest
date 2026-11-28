import { execFile } from "node:child_process";
import { access, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

const PROVIDER = process.env.TTS_PROVIDER || "say";
const SAY_VOICE = process.env.SAY_VOICE || "Kyoko";
/** Sakura explains Yasashii Phrase lessons in English with this voice (Kyoko reads English poorly) */
const SAY_VOICE_EN = process.env.SAY_VOICE_EN || "Samantha";
const EDGE_VOICE = process.env.EDGE_VOICE || "ja-JP-NanamiNeural";
/**
 * Sakura's Japanese voice character. Kyoko barely reacts to `say -r`, and stretching the audio (tempo < 1) makes
 * it sound smeared/synthetic, so the calmer pace comes mainly from short pauses between phrases (`[[slnc]]`,
 * native to the voice) and the cuter tone from a high-quality pitch shift (ffmpeg rubberband).
 *   SAY_PAUSE_MS: pause after 。！？ (half after 、), 0 = off
 *   SAY_TEMPO_JA: < 1 stretches (slower, but adds artifacts) · SAY_PITCH_JA: > 1 higher (1.12 ≈ +2 semitones)
 */
const SAY_PAUSE_MS = Number(process.env.SAY_PAUSE_MS || 300);
/** Native speaking rate: the Enhanced voice slows its syllables itself (170 → 60 ≈ 30 % slower), without artifacts */
const SAY_RATE_JA = Number(process.env.SAY_RATE_JA || 80);
const SAY_TEMPO_JA = Number(process.env.SAY_TEMPO_JA || 1);
/** "Slow voice" setting: slowest native rate and longer pauses */
const SLOW_RATE_JA = 60;
const SLOW_PAUSE_FACTOR = 1.8;
/** Rubber Band CLI (R3 "finer" engine) sounds much cleaner than ffmpeg's built-in filter (R2) */
const RUBBERBAND_BIN = process.env.RUBBERBAND_BIN || "/opt/homebrew/bin/rubberband";
const SAY_PITCH_JA = Number(process.env.SAY_PITCH_JA || 1.12);
const FFMPEG_ENV = { ...process.env, PATH: `/opt/homebrew/bin:/usr/local/bin:/usr/bin:${process.env.PATH ?? ""}` };
const EDGE_VOICE_EN = process.env.EDGE_VOICE_EN || "en-US-AriaNeural";
/** Edge is an unofficial service and can hang forever when it refuses a request */
const EDGE_TIMEOUT_MS = 6000;
const EDGE_RETRY_AFTER_MS = 10 * 60 * 1000;
let edgeDownUntil = 0;

export type Speech = { audio: Buffer; mimeType: string; provider: string };
export type SpeechLang = "ja" | "en";

/** macOS built-in voice — fully offline, ~0.5s per sentence */
async function sayTTS(text: string, slow: boolean, lang: SpeechLang): Promise<Speech> {
  if (process.platform !== "darwin") throw new Error("'say' TTS is only available on macOS");
  const dir = await mkdtemp(path.join(os.tmpdir(), "nihongo-tts-"));
  try {
    const txt = path.join(dir, "in.txt");
    const wav = path.join(dir, "out.wav");
    // pass text via file so it can never be read as a CLI flag; strip "[[ ]]" so only our own voice commands exist
    let spoken = text.replace(/\[\[|\]\]/g, "");
    if (lang === "ja" && SAY_PAUSE_MS > 0) {
      const pause = Math.round(SAY_PAUSE_MS * (slow ? SLOW_PAUSE_FACTOR : 1));
      spoken = spoken
        .replace(/([。！？!?])(?=\S)/g, `$1[[slnc ${pause}]]`)
        .replace(/、(?=\S)/g, `、[[slnc ${Math.round(pause / 2)}]]`);
    }
    await writeFile(txt, spoken, "utf8");
    const voice = lang === "en" ? SAY_VOICE_EN : SAY_VOICE;
    // Japanese speed is shaped by rubberband below (tempo), so its say rate stays fixed
    const rate = lang === "en" ? (slow ? "140" : "180") : String(slow ? Math.min(SLOW_RATE_JA, SAY_RATE_JA) : SAY_RATE_JA);
    await run("say", ["-v", voice, "-r", rate, "-f", txt, "-o", wav, "--file-format=WAVE", "--data-format=LEI16@22050"]);
    const tempo = SAY_TEMPO_JA;
    if (lang === "ja" && (tempo !== 1 || SAY_PITCH_JA !== 1)) {
      const styled = path.join(dir, "styled.wav");
      try {
        if (await access(RUBBERBAND_BIN).then(() => true, () => false)) {
          // -3 = R3 engine, -t = time ratio (> 1 longer), -f = frequency ratio (> 1 higher)
          await run(RUBBERBAND_BIN, ["-3", "-q", "-t", String(1 / tempo), "-f", String(SAY_PITCH_JA), wav, styled]);
        } else {
          await run("ffmpeg", ["-loglevel", "error", "-y", "-i", wav, "-af", `rubberband=tempo=${tempo}:pitch=${SAY_PITCH_JA}:pitchq=quality`, styled], { env: FFMPEG_ENV });
        }
        return { audio: await readFile(styled), mimeType: "audio/wav", provider: "say" };
      } catch (err) {
        console.warn("[tts] voice styling failed, using the plain voice:", err instanceof Error ? err.message : err);
      }
    }
    return { audio: await readFile(wav), mimeType: "audio/wav", provider: "say" };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

async function edgeTTS(text: string, slow: boolean, lang: SpeechLang): Promise<Speech> {
  const { EdgeTTS } = await import("edge-tts-universal");
  const tts = new EdgeTTS(text, lang === "en" ? EDGE_VOICE_EN : EDGE_VOICE, { rate: slow ? "-30%" : "+0%" });
  const result = await Promise.race([
    tts.synthesize(),
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("Edge TTS timed out")), EDGE_TIMEOUT_MS)),
  ]);
  const audio = Buffer.from(await result.audio.arrayBuffer());
  if (!audio.length) throw new Error("Edge TTS returned empty audio");
  return { audio, mimeType: "audio/mpeg", provider: "edge" };
}

/**
 * ElevenLabs (TTS_PROVIDER=elevenlabs): Sakura's voice in the cloud, so it also runs on Vercel (no macOS `say`).
 * One multilingual model reads both the Japanese lines and the English lesson narration; ELEVENLABS_VOICE_ID_EN can
 * give English its own voice. The "slow voice" setting uses ElevenLabs' speed control.
 */
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY || "";
const ELEVENLABS_VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "";
const ELEVENLABS_VOICE_ID_EN = process.env.ELEVENLABS_VOICE_ID_EN || ELEVENLABS_VOICE_ID;
const ELEVENLABS_MODEL = process.env.ELEVENLABS_MODEL || "eleven_multilingual_v2";

/**
 * The plan allows a few concurrent requests (5 on Creator) and lessons prefetch several lines at once, so calls are
 * queued (at most ELEVEN_MAX_ACTIVE in flight) and a 429 is retried after a short wait instead of switching voices.
 * Generated audio is kept in memory: lessons and Sakura's scripted lines repeat a lot.
 */
const ELEVEN_MAX_ACTIVE = 3;
let elevenActive = 0;
const elevenWaiting: (() => void)[] = [];
async function elevenSlot<T>(job: () => Promise<T>): Promise<T> {
  if (elevenActive >= ELEVEN_MAX_ACTIVE) await new Promise<void>((resolve) => elevenWaiting.push(resolve));
  elevenActive++;
  try {
    return await job();
  } finally {
    elevenActive--;
    elevenWaiting.shift()?.();
  }
}
const elevenCache = new Map<string, Speech>();
const ELEVEN_CACHE_MAX = 300;

async function elevenLabsTTS(text: string, slow: boolean, lang: SpeechLang): Promise<Speech> {
  const key = `${lang}|${slow ? 1 : 0}|${text}`;
  const hit = elevenCache.get(key);
  if (hit) return hit;
  for (let attempt = 0; ; attempt++) {
    try {
      const speech = await elevenSlot(() => elevenLabsRequest(text, slow, lang));
      if (elevenCache.size >= ELEVEN_CACHE_MAX) elevenCache.delete(elevenCache.keys().next().value!);
      elevenCache.set(key, speech);
      return speech;
    } catch (err) {
      const busy = err instanceof Error && /ElevenLabs 429/.test(err.message);
      if (!busy || attempt >= 5) throw err;
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1) + Math.random() * 300));
    }
  }
}

/**
 * ElevenLabs guesses kanji readings itself and sometimes gets them wrong (袋 was heard back as 礼). Japanese text is
 * sent with kanji replaced by our kuromoji readings (the same ones the furigana shows, incl. READING_FIXES), so the
 * voice always says what the screen says. Kana and katakana stay as written.
 */
async function speakableJapanese(text: string): Promise<string> {
  try {
    const { toRuby } = await import("./japanese");
    return (await toRuby(text)).map((s) => s.reading ?? s.text).join("");
  } catch {
    return text;
  }
}

async function elevenLabsRequest(text: string, slow: boolean, lang: SpeechLang): Promise<Speech> {
  if (!ELEVENLABS_API_KEY || !ELEVENLABS_VOICE_ID) throw new Error("Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID");
  if (lang === "ja") text = await speakableJapanese(text);
  const voice = lang === "en" ? ELEVENLABS_VOICE_ID_EN : ELEVENLABS_VOICE_ID;
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": ELEVENLABS_API_KEY, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({
      text,
      model_id: ELEVENLABS_MODEL,
      language_code: lang,
      voice_settings: { stability: 0.5, similarity_boost: 0.75, speed: slow ? 0.75 : lang === "ja" ? 0.92 : 1 },
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return { audio: Buffer.from(await res.arrayBuffer()), mimeType: "audio/mpeg", provider: "elevenlabs" };
}

export async function synthesize(text: string, slow = false, lang: SpeechLang = "ja"): Promise<Speech> {
  if (PROVIDER === "elevenlabs") {
    try {
      return await elevenLabsTTS(text, slow, lang);
    } catch (err) {
      // On a Mac, fall back to the offline voice; elsewhere (Vercel) there is nothing to fall back to
      if (process.platform !== "darwin") throw err;
      console.warn("[tts] ElevenLabs failed, using macOS say:", err instanceof Error ? err.message : err);
    }
  }
  if (PROVIDER === "edge" && Date.now() >= edgeDownUntil) {
    try {
      return await edgeTTS(text, slow, lang);
    } catch (err) {
      edgeDownUntil = Date.now() + EDGE_RETRY_AFTER_MS;
      console.warn("[tts] Edge failed, using macOS say for 10 min:", err instanceof Error ? err.message : err);
    }
  }
  return sayTTS(text, slow, lang);
}
