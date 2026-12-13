import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { access, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import type { MouthCue } from "./lipsync";
import { cuesFromAlignment, cuesFromVoicevox, wavSeconds } from "./moraLipsync";

const run = promisify(execFile);
const wantsEngineCues = () => process.env.LIPSYNC !== "rhubarb" && process.env.LIPSYNC !== "off";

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

/** cues: mouth shapes from the engine's own timing (VOICEVOX moras, ElevenLabs characters), when it has them */
export type Speech = { audio: Buffer; mimeType: string; provider: string; cues?: MouthCue[] | null };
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

/**
 * Persistent cache (TtsCache table): ElevenLabs bills every character, and most of Sakura's lines are the same for
 * everyone (lesson walkthroughs, scripted scenario lines, test sentences), while serverless instances forget the
 * in-memory cache quickly. TTS_DB_CACHE=off disables it. Failures never break speech.
 */
const dbCacheOn = () => process.env.TTS_DB_CACHE !== "off";

async function dbCacheGet(key: string): Promise<Speech | null> {
  if (!dbCacheOn()) return null;
  try {
    const { prisma } = await import("./db");
    const row = await prisma.ttsCache.findUnique({ where: { key } });
    if (!row) return null;
    void prisma.ttsCache.update({ where: { key }, data: { hits: { increment: 1 }, lastUsedAt: new Date() } }).catch(() => {});
    return { audio: Buffer.from(row.audio), mimeType: row.mimeType, provider: row.provider, cues: (row.cues as MouthCue[] | null) ?? null };
  } catch (e) {
    console.warn("[tts] cache read failed:", e instanceof Error ? e.message : e);
    return null;
  }
}

async function dbCachePut(key: string, lang: SpeechLang, text: string, speech: Speech): Promise<void> {
  if (!dbCacheOn()) return;
  try {
    const { prisma } = await import("./db");
    const data = { provider: speech.provider, lang, text, audio: speech.audio, mimeType: speech.mimeType, cues: (speech.cues ?? undefined) as never, chars: text.length };
    await prisma.ttsCache.upsert({ where: { key }, create: { key, ...data }, update: data });
  } catch (e) {
    console.warn("[tts] cache write failed:", e instanceof Error ? e.message : e);
  }
}

async function elevenLabsTTS(text: string, slow: boolean, lang: SpeechLang): Promise<Speech> {
  // The exact text sent: Japanese with our readings in kana (so a reading fix also makes fresh audio)
  const sent = lang === "ja" ? await speakableJapanese(text) : text;
  const timed = wantsEngineCues();
  const voice = lang === "en" ? ELEVENLABS_VOICE_ID_EN : ELEVENLABS_VOICE_ID;
  const key = createHash("sha256")
    .update(JSON.stringify(["elevenlabs", voice, ELEVENLABS_MODEL, lang, elevenSettings(slow, lang), timed, sent]))
    .digest("hex");
  const hit = elevenCache.get(key) ?? (await dbCacheGet(key));
  if (hit) {
    elevenCache.set(key, hit);
    return hit;
  }
  for (let attempt = 0; ; attempt++) {
    try {
      const speech = await elevenSlot(() => elevenLabsRequest(sent, slow, lang));
      if (elevenCache.size >= ELEVEN_CACHE_MAX) elevenCache.delete(elevenCache.keys().next().value!);
      elevenCache.set(key, speech);
      await dbCachePut(key, lang, sent, speech);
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
 * voice always says what the screen says. Kana and katakana stay as written, except the particles は/へ, sent as わ/え
 * (in all-kana text ElevenLabs read 〜はありますか as "ha arimasu ka").
 */
async function speakableJapanese(text: string): Promise<string> {
  try {
    const { toSpeakableKana } = await import("./japanese");
    return await toSpeakableKana(text);
  } catch {
    return text;
  }
}

/** Voice settings sent with every request; part of the cache key, so changing them makes fresh audio */
const elevenSettings = (slow: boolean, lang: SpeechLang) => ({ stability: 0.5, similarity_boost: 0.75, speed: slow ? 0.75 : lang === "ja" ? 0.92 : 1 });

/** `text` is already what gets sent (Japanese converted to kana by elevenLabsTTS) */
async function elevenLabsRequest(text: string, slow: boolean, lang: SpeechLang): Promise<Speech> {
  if (!ELEVENLABS_API_KEY || !ELEVENLABS_VOICE_ID) throw new Error("Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID");
  const voice = lang === "en" ? ELEVENLABS_VOICE_ID_EN : ELEVENLABS_VOICE_ID;
  // with-timestamps also returns when each character is spoken (mora lip-sync; Japanese is sent as kana)
  const timed = wantsEngineCues();
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}${timed ? "/with-timestamps" : ""}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": ELEVENLABS_API_KEY, "Content-Type": "application/json", Accept: timed ? "application/json" : "audio/mpeg" },
    body: JSON.stringify({
      text,
      model_id: ELEVENLABS_MODEL,
      language_code: lang,
      voice_settings: elevenSettings(slow, lang),
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 200)}`);
  if (timed) {
    const data = (await res.json()) as {
      audio_base64: string;
      alignment?: { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] } | null;
    };
    const a = data.alignment;
    const cues = a?.characters?.length ? cuesFromAlignment(a.characters, a.character_start_times_seconds, a.character_end_times_seconds) : null;
    return { audio: Buffer.from(data.audio_base64, "base64"), mimeType: "audio/mpeg", provider: "elevenlabs", cues };
  }
  return { audio: Buffer.from(await res.arrayBuffer()), mimeType: "audio/mpeg", provider: "elevenlabs" };
}

/**
 * VOICEVOX + Piper (TTS_PROVIDER=voicevox): free voices we host ourselves, so they also run on a Linux server.
 *   • Japanese → VOICEVOX engine over HTTP (default speaker 8 = 春日部つむぎ; credit "VOICEVOX:春日部つむぎ")
 *   • English  → Kokoro-82M over HTTP (default voice af_heart, Apache-2.0): far livelier than Piper. The API is
 *     Kokoro-FastAPI's (`scripts/kokoro-server.py` locally, its Docker image on a server). If Kokoro is down, Piper
 *     (en_US-amy-medium; licence unclear) speaks instead.
 * PIPER_SPEAKER picks a speaker in multi-speaker models (e.g. libritts_r) and PIPER_PITCH_SEMITONES shifts the
 * English voice with Rubber Band (keep it small: +4 sounded unnatural).
 * Both return WAV, so Rhubarb lip-sync (lib/lipsync.ts) works unchanged. On a Mac a failure falls back to `say`.
 */
const VOICEVOX_URL = (process.env.VOICEVOX_URL || "http://localhost:50021").replace(/\/+$/, "");
const VOICEVOX_SPEAKER = Number(process.env.VOICEVOX_SPEAKER || 8);
/** A touch slower than native for learners; the "slow voice" setting slows down further */
const VOICEVOX_SPEED = Number(process.env.VOICEVOX_SPEED || 0.95);
const VOICEVOX_SLOW_SPEED = Number(process.env.VOICEVOX_SLOW_SPEED || 0.75);
/** Liveliness: intonation (1 = default, higher = more expressive) and pitch shift (0 = default), e.g. for the pitch video */
const VOICEVOX_INTONATION = Number(process.env.VOICEVOX_INTONATION || 1);
const VOICEVOX_PITCH = Number(process.env.VOICEVOX_PITCH || 0);
const KOKORO_URL = (process.env.KOKORO_URL || "http://localhost:8880").replace(/\/+$/, "");
const KOKORO_VOICE = process.env.KOKORO_VOICE || "af_heart";
const KOKORO_SPEED = Number(process.env.KOKORO_SPEED || 1);
const KOKORO_SLOW_SPEED = Number(process.env.KOKORO_SLOW_SPEED || 0.8);
const PIPER_BIN = process.env.PIPER_BIN || path.join(process.cwd(), "tools/piper/.venv/bin/piper");
const PIPER_MODEL = process.env.PIPER_MODEL || path.join(process.cwd(), "tools/piper/voices/en_US-amy-medium.onnx");
/** Speaker in a multi-speaker model (libritts_r has 904), "" for single-speaker models like Amy */
const PIPER_SPEAKER = process.env.PIPER_SPEAKER ?? "";
/** Pitch shift in semitones for the English voice; 0 = Piper's own pitch */
const PIPER_PITCH_SEMITONES = Number(process.env.PIPER_PITCH_SEMITONES ?? 0);

/** Lessons and scripted lines repeat a lot, so generated audio is kept in memory */
const localCache = new Map<string, Speech>();
const LOCAL_CACHE_MAX = 300;

/** Emoji and stray symbols would be read out letter by letter */
const speakable = (text: string) => text.replace(/\p{Extended_Pictographic}|\uFE0F/gu, "").replace(/\s+/g, " ").trim();

/**
 * VOICEVOX reads kanji with its own dictionary. Two corrections before sending (the screen text is unchanged):
 *   • "noun + はいりません/はいらない" is parsed as 入りません (hairimasen); は要りません reads ふくろわ いりません
 *   • READING_FIXES words go in as kana (日本 → にほん, 降りそう → ふりそう), matching the furigana
 */
async function voicevoxText(text: string): Promise<string> {
  const t = text
    .replace(/(?<=[^\s、。！？!?])はいりません/g, "は要りません")
    .replace(/(?<=[^\s、。！？!?])はいらない/g, "は要らない")
    // Words VOICEVOX's own dictionary gets wrong (found by comparing it with our readings for every scenario line)
    .replace(/お米/g, "オコメ")
    .replace(/船便/g, "フナビン")
    // The formula fragment "方、教えて" (〜方を教えてください): a lone 方 is かた (way of doing), not ほう
    .replace(/^([\s〜~～]*)方(?=[、をは])/, "$1かた");
  try {
    const { withFixedReadings } = await import("./japanese");
    return await withFixedReadings(t);
  } catch {
    return t;
  }
}

type VoicevoxMora = { consonant: string | null; consonant_length: number | null; vowel: string; vowel_length: number };
type VoicevoxQuery = { accent_phrases: { moras: VoicevoxMora[]; pause_mora: VoicevoxMora | null }[]; speedScale: number; intonationScale?: number; pitchScale?: number; prePhonemeLength: number; postPhonemeLength: number };

async function voicevoxTTS(text: string, slow: boolean): Promise<Speech> {
  const speaker = String(VOICEVOX_SPEAKER);
  text = await voicevoxText(text);
  // A formula fragment that opens with a particle ("はありますか"): the sentence-initial わ is so short that it
  // vanishes or sounds like "ha". Lengthen it and add a short break after it ("wa, arimasu ka").
  let leadParticle = false;
  try {
    const { startsWithParticle } = await import("./japanese");
    leadParticle = await startsWithParticle(text);
  } catch {}
  if (leadParticle) text = text.replace(/^([\s〜~～]*[はへを])(?![、,])/, "$1、");
  const q = await fetch(`${VOICEVOX_URL}/audio_query?${new URLSearchParams({ text, speaker })}`, { method: "POST", signal: AbortSignal.timeout(15_000) });
  if (!q.ok) throw new Error(`VOICEVOX audio_query ${q.status}: ${(await q.text()).slice(0, 200)}`);
  const query = (await q.json()) as VoicevoxQuery;
  query.speedScale = slow ? VOICEVOX_SLOW_SPEED : VOICEVOX_SPEED;
  query.intonationScale = VOICEVOX_INTONATION;
  query.pitchScale = VOICEVOX_PITCH;
  const first = query.accent_phrases[0];
  if (leadParticle && first?.moras[0]) {
    const m = first.moras[0];
    m.consonant_length = Math.max(m.consonant_length ?? 0, 0.08);
    m.vowel_length *= 1.6;
    query.prePhonemeLength = Math.max(query.prePhonemeLength, 0.2);
    if (first.pause_mora) first.pause_mora.vowel_length = 0.12;
  }
  const res = await fetch(`${VOICEVOX_URL}/synthesis?${new URLSearchParams({ speaker })}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "audio/wav" },
    body: JSON.stringify(query),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`VOICEVOX synthesis ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const audio = Buffer.from(await res.arrayBuffer());
  // Mora lip-sync: the query holds the exact length of every consonant, vowel and pause
  const cues = wantsEngineCues() ? cuesFromVoicevox(query, wavSeconds(audio)) : null;
  return { audio, mimeType: "audio/wav", provider: "voicevox", cues };
}

async function kokoroTTS(text: string, slow: boolean): Promise<Speech> {
  const res = await fetch(`${KOKORO_URL}/v1/audio/speech`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "kokoro", input: text, voice: KOKORO_VOICE, speed: slow ? KOKORO_SLOW_SPEED : KOKORO_SPEED, response_format: "wav" }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Kokoro ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return { audio: Buffer.from(await res.arrayBuffer()), mimeType: "audio/wav", provider: "kokoro" };
}

/** English: Kokoro first, Piper if Kokoro isn't reachable */
async function englishTTS(text: string, slow: boolean): Promise<Speech> {
  try {
    return await kokoroTTS(text, slow);
  } catch (err) {
    console.warn("[tts] Kokoro failed, using Piper:", err instanceof Error ? err.message : err);
    return piperTTS(text, slow);
  }
}

async function piperTTS(text: string, slow: boolean): Promise<Speech> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "nihongo-piper-"));
  try {
    const txt = path.join(dir, "in.txt");
    const wav = path.join(dir, "out.wav");
    await writeFile(txt, text, "utf8"); // text via a file, never as a CLI argument
    const args = ["-m", PIPER_MODEL, "-i", txt, "-f", wav, "--length-scale", slow ? "1.3" : "1"];
    if (PIPER_SPEAKER) args.push("-s", PIPER_SPEAKER);
    await run(PIPER_BIN, args, { timeout: 30_000 });
    if (PIPER_PITCH_SEMITONES) {
      const shifted = path.join(dir, "pitched.wav");
      try {
        await run(RUBBERBAND_BIN, ["-3", "-q", "-p", String(PIPER_PITCH_SEMITONES), wav, shifted], { timeout: 30_000 });
        return { audio: await readFile(shifted), mimeType: "audio/wav", provider: "piper" };
      } catch (err) {
        console.warn("[tts] Rubber Band pitch shift failed, using Piper's own pitch:", err instanceof Error ? err.message : err);
      }
    }
    return { audio: await readFile(wav), mimeType: "audio/wav", provider: "piper" };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

async function selfHostedTTS(text: string, slow: boolean, lang: SpeechLang): Promise<Speech> {
  const clean = speakable(text);
  if (!clean) throw new Error("Nothing to speak");
  const key = `${lang}|${slow ? 1 : 0}|${clean}`;
  const hit = localCache.get(key);
  if (hit) return hit;
  const speech = lang === "en" ? await englishTTS(clean, slow) : await voicevoxTTS(clean, slow);
  if (localCache.size >= LOCAL_CACHE_MAX) localCache.delete(localCache.keys().next().value!);
  localCache.set(key, speech);
  return speech;
}

export async function synthesize(text: string, slow = false, lang: SpeechLang = "ja"): Promise<Speech> {
  if (PROVIDER === "voicevox") {
    try {
      return await selfHostedTTS(text, slow, lang);
    } catch (err) {
      if (process.platform !== "darwin") throw err;
      console.warn(`[tts] ${lang === "en" ? "Kokoro/Piper" : "VOICEVOX"} failed, using macOS say:`, err instanceof Error ? err.message : err);
    }
  }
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
