import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

/**
 * Speech-to-text with whisper.cpp + Kotoba-Whisper v2.0 (Japanese-optimised, Apache-2.0).
 * Install: `brew install whisper.cpp ffmpeg` and `npm run stt-model`.
 */
const WHISPER_BIN = process.env.WHISPER_BIN || "whisper-cli";
const WHISPER_MODEL = process.env.WHISPER_MODEL || path.join(process.cwd(), "stt-models/ggml-kotoba-whisper-v2.0-q5_0.bin");
// Homebrew binaries are not always on the PATH of a GUI-launched dev server
const ENV = { ...process.env, PATH: `/opt/homebrew/bin:/usr/local/bin:/usr/bin:${process.env.PATH ?? ""}` };

/** Phrases Whisper invents from silence/noise (learned from YouTube subtitles) */
const HALLUCINATIONS = [/ご視聴ありがとうございました/, /チャンネル登録/, /字幕/, /最後までご覧/, /お疲れ様でした。?$/];

const extFor = (mime: string) =>
  mime.includes("webm") ? "webm" : mime.includes("mp4") || mime.includes("m4a") ? "mp4" : mime.includes("ogg") ? "ogg" : mime.includes("mpeg") ? "mp3" : "wav";

/**
 * STT_PROVIDER=elevenlabs: ElevenLabs Scribe in the cloud (runs on Vercel, where whisper.cpp can't). On a Mac a
 * failed request falls back to whisper.cpp.
 */
const STT_PROVIDER = process.env.STT_PROVIDER || "whisper";
const ELEVENLABS_STT_MODEL = process.env.ELEVENLABS_STT_MODEL || "scribe_v2";

/**
 * Words the learner is expected to use (the drill's given form, a mission step's hint chips), sent as Scribe
 * keyterms: like Kotoba-Whisper's prompt, they make accented learner speech land on the right words.
 */
function keyterms(hint?: string): string[] {
  if (!hint) return [];
  const words = hint
    .replace(/[〜~、。！？!?「」（）()・,.]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w && w.length <= 40);
  // Drop fragments already inside another term (で next to でください): Whisper copied such lists word for word
  const unique = [...new Set(words)];
  return unique.filter((w) => !unique.some((o) => o !== w && o.includes(w))).slice(0, 50);
}

async function elevenLabsSTT(audio: Buffer, mime: string, hint?: string): Promise<string> {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error("Set ELEVENLABS_API_KEY");
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(audio)], { type: mime }), `speech.${extFor(mime)}`);
  form.append("model_id", ELEVENLABS_STT_MODEL);
  form.append("language_code", "ja");
  form.append("tag_audio_events", "false");
  for (const term of keyterms(hint)) form.append("keyterms", term);
  const res = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
    method: "POST",
    headers: { "xi-api-key": key },
    body: form,
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`ElevenLabs STT ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = (await res.json()) as { text?: string };
  return (data.text ?? "").trim();
}

/**
 * STT_PROVIDER=groq: Whisper large-v3(-turbo) hosted by Groq (OpenAI-compatible, free tier with daily limits,
 * $0.04–0.111 per audio hour after that). The hint goes in as Whisper's prompt, like the local whisper.cpp path.
 */
const GROQ_STT_MODEL = process.env.GROQ_STT_MODEL || "whisper-large-v3";

/** Whisper sometimes returns its prompt instead of the speech: the same words, in order, split by 、 (4 Dec 2026:
 * 入らない、でください、で for a spoken 入らないでください) */
function echoesPrompt(text: string, words: string[]): boolean {
  if (words.length < 2) return false;
  const parts = text.split(/[、,，]\s*/).map((p) => p.replace(/[。.！？!?\s]/g, "")).filter(Boolean);
  return parts.length === words.length && parts.every((p, i) => p === words[i]);
}

/** Whisper also appends prompt words after the real speech (…ほうがいいです、ほうがいいです): drop trailing 、-separated
 * pieces that are exactly a prompt word already said before them (a pause before a real ending is kept) */
function dropEchoedTail(text: string, words: string[]): string {
  if (!words.length) return text;
  const parts = text.split(/(?<=[、,，])\s*/);
  const bare = (p: string) => p.replace(/[、,，。.！？!?\s]/g, "");
  while (parts.length > 1) {
    const last = bare(parts[parts.length - 1]);
    if (!words.includes(last) || !bare(parts.slice(0, -1).join("")).includes(last)) break;
    parts.pop();
  }
  return parts.join("").replace(/[、,，]\s*$/, "").trim();
}

async function groqSTT(audio: Buffer, mime: string, hint?: string, model = GROQ_STT_MODEL): Promise<string> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("Set GROQ_API_KEY");
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(audio)], { type: mime }), `speech.${extFor(mime)}`);
  form.append("model", model);
  form.append("language", "ja");
  form.append("temperature", "0");
  form.append("response_format", "json");
  // Whisper copies its prompt verbatim when unsure, so send only the clean words (no 〜 placeholders) as a list
  const words = keyterms(hint);
  if (words.length) form.append("prompt", words.join("、").slice(0, 200));
  for (let attempt = 0; ; attempt++) {
    const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      body: form,
      signal: AbortSignal.timeout(20_000),
    });
    if (res.status === 429 && attempt < 2) {
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`Groq STT ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const text = (((await res.json()) as { text?: string }).text ?? "").replace(/\s+/g, " ").trim();
    // The prompt came back instead of the speech: ask once more without a hint
    if (echoesPrompt(text, words)) return groqSTT(audio, mime, undefined, model);
    const clean = dropEchoedTail(text, words);
    return HALLUCINATIONS.some((h) => h.test(clean)) ? "" : clean;
  }
}

/** For benchmarks: run one specific cloud engine regardless of STT_PROVIDER */
export const cloudSTT = { groq: groqSTT, elevenlabs: elevenLabsSTT };

export async function transcribeJapanese(audio: Buffer, mime: string, prompt?: string): Promise<string> {
  if (STT_PROVIDER === "elevenlabs" || STT_PROVIDER === "groq") {
    try {
      return STT_PROVIDER === "groq" ? await groqSTT(audio, mime, prompt) : await elevenLabsSTT(audio, mime, prompt);
    } catch (err) {
      if (process.platform !== "darwin") throw err;
      console.warn(`[stt] ${STT_PROVIDER} failed, using whisper.cpp:`, err instanceof Error ? err.message : err);
    }
  }
  const dir = await mkdtemp(path.join(os.tmpdir(), "nihongo-stt-"));
  try {
    const input = path.join(dir, `source.${extFor(mime)}`); // never "in.wav": that is the converted output
    const wav = path.join(dir, "in.wav");
    await writeFile(input, audio);
    // whisper.cpp wants 16 kHz mono PCM
    await run("ffmpeg", ["-loglevel", "error", "-y", "-i", input, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", wav], { env: ENV });
    const args = ["-m", WHISPER_MODEL, "-l", "ja", "-nt", "-np", "-f", wav];
    if (prompt) args.push("--prompt", prompt.slice(0, 200));
    const { stdout } = await run(WHISPER_BIN, args, { env: ENV, timeout: 60_000, maxBuffer: 1024 * 1024 });
    const text = stdout.replace(/\s+/g, " ").trim();
    return HALLUCINATIONS.some((h) => h.test(text)) ? "" : text;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
