import { execFile } from "node:child_process";
import { access, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

/** Hanna-Barbera mouth shapes from Rhubarb: A closed (M B P) … F puckered (U W), G F/V, H L, X rest */
export type MouthShape = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "X";
export type MouthCue = { start: number; end: number; value: MouthShape };

const RHUBARB_BIN = process.env.RHUBARB_BIN || path.join(process.cwd(), "tools/rhubarb/rhubarb");
const ENV = { ...process.env, PATH: `/opt/homebrew/bin:/usr/local/bin:/usr/bin:${process.env.PATH ?? ""}` };
let available: boolean | null = null;

/**
 * Timed mouth shapes for a speech recording (Rhubarb Lip Sync, phonetic recognizer = language independent).
 * Returns null when Rhubarb isn't installed or fails — callers fall back to volume-based lip-sync.
 */
export async function mouthCues(audio: Buffer, mimeType: string): Promise<MouthCue[] | null> {
  if (available === null) available = await access(RHUBARB_BIN).then(() => true, () => false);
  if (!available) return null;
  const dir = await mkdtemp(path.join(os.tmpdir(), "nihongo-lips-"));
  try {
    const wav = path.join(dir, "speech.wav");
    if (mimeType.includes("wav")) await writeFile(wav, audio);
    else {
      // Rhubarb reads WAV/OGG only (Edge TTS returns MP3)
      const src = path.join(dir, "speech.mp3");
      await writeFile(src, audio);
      await run("ffmpeg", ["-loglevel", "error", "-y", "-i", src, "-ac", "1", wav], { env: ENV });
    }
    const out = path.join(dir, "cues.json");
    await run(RHUBARB_BIN, ["-f", "json", "-r", "phonetic", "-q", "-o", out, wav], { env: ENV, timeout: 20_000 });
    const data = JSON.parse(await readFile(out, "utf8")) as { mouthCues?: MouthCue[] };
    return data.mouthCues ?? null;
  } catch (err) {
    console.warn("[lipsync] Rhubarb failed, using volume lip-sync:", err instanceof Error ? err.message : err);
    return null;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/**
 * LIPSYNC in .env chooses where mouth shapes come from:
 *   auto (default): the voice engine's mora/character timing when it has it (VOICEVOX, ElevenLabs), else Rhubarb if
 *                   installed, else none (the avatar then moves the mouth with the volume)
 *   mora:    engine timing, or an estimate from the text (no Rhubarb needed: works on Vercel)
 *   rhubarb: always Rhubarb (needs the binary)
 *   off:     no cues, volume only
 */
export type LipsyncMode = "auto" | "mora" | "rhubarb" | "off";
export const LIPSYNC: LipsyncMode = (["auto", "mora", "rhubarb", "off"] as const).find((m) => m === process.env.LIPSYNC) ?? "auto";

/** Cues for a synthesized line, following LIPSYNC. `engineCues` = timing the TTS engine gave (null if none). */
export async function speechCues(audio: Buffer, mimeType: string, text: string, engineCues: MouthCue[] | null | undefined): Promise<MouthCue[] | null> {
  if (LIPSYNC === "off") return null;
  if (LIPSYNC === "rhubarb") return mouthCues(audio, mimeType);
  if (engineCues?.length) return engineCues;
  if (LIPSYNC === "auto") return mouthCues(audio, mimeType);
  // mora without engine timing: spread the kana / letters over the audio
  const { estimateCues, wavSeconds } = await import("./moraLipsync");
  const seconds = wavSeconds(audio);
  if (!seconds) return null;
  let spoken = text;
  if (/[一-龯]/.test(text)) {
    try {
      const { toHiragana } = await import("./japanese");
      spoken = await toHiragana(text);
    } catch {}
  }
  return estimateCues(spoken, seconds);
}
