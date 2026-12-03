/**
 * Mora-based lip-sync (LIPSYNC=mora/auto): timed mouth shapes from the voice engine's own timing, no Rhubarb needed,
 * so it also runs on Vercel. Output uses Rhubarb's shapes (lib/lipsync.ts), so the avatar code doesn't change:
 *   A closed (m/b/p, ん, っ) · B slightly open (i, most consonants) · C e · D a (wide) · E o · F u / w (rounded) · X rest
 * Timing sources:
 *   • VOICEVOX: the exact length of every consonant, vowel and pause in its audio_query (cuesFromVoicevox)
 *   • ElevenLabs: start/end of every character from /with-timestamps; Japanese is sent as kana, so a character is
 *     a mora (cuesFromAlignment)
 *   • anything else: kana or letters spread over the audio length (estimateCues), a rough fallback
 */
import type { MouthCue, MouthShape } from "./lipsync";

const VOWEL_OF: Record<string, "a" | "i" | "u" | "e" | "o"> = {};
const ROWS: [string, "a" | "i" | "u" | "e" | "o"][] = [
  ["あぁかがさざただなはばぱまやゃらわゎ", "a"],
  ["いぃきぎしじちぢにひびぴみりゐ", "i"],
  ["うぅくぐすずつづぬふぶぷむゆゅるゔ", "u"],
  ["えぇけげせぜてでねへべぺめれゑ", "e"],
  ["おぉこごそぞとどのほぼぽもよょろを", "o"],
];
for (const [chars, v] of ROWS) for (const c of chars) VOWEL_OF[c] = v;
const BILABIAL = new Set("まみむめもばびぶべぼぱぴぷぺぽ");
const ROUNDED_ONSET = new Set("わふ");
const SHAPE: Record<string, MouthShape> = { a: "D", i: "B", u: "F", e: "C", o: "E" };

const toHira = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

/** Join neighbouring cues with the same shape and drop zero-length ones */
function tidy(cues: MouthCue[]): MouthCue[] {
  const out: MouthCue[] = [];
  for (const c of cues) {
    if (c.end - c.start < 0.005) continue;
    const last = out[out.length - 1];
    if (last && last.value === c.value && Math.abs(last.end - c.start) < 0.02) last.end = c.end;
    else out.push({ start: +c.start.toFixed(3), end: +c.end.toFixed(3), value: c.value });
  }
  return out;
}

/** One kana (or a Latin letter) over [start, end): an onset shape for m/b/p and w/f, then the vowel */
function kanaCues(ch: string, start: number, end: number, prev: MouthShape): MouthCue[] {
  const c = toHira(ch);
  if (c === "ん") return [{ start, end, value: "A" }];
  if (c === "っ") return [{ start, end, value: "A" }];
  if (c === "ー") return [{ start, end, value: prev === "X" || prev === "A" ? "B" : prev }];
  const v = VOWEL_OF[c];
  if (v) {
    const onset = BILABIAL.has(c) ? "A" : ROUNDED_ONSET.has(c) ? "F" : null;
    if (!onset) return [{ start, end, value: SHAPE[v] }];
    const split = start + (end - start) * 0.35;
    return [
      { start, end: split, value: onset },
      { start: split, end, value: SHAPE[v] },
    ];
  }
  return latinCues(ch, start, end);
}

/** English letters, roughly: vowels open the mouth, m/b/p close it, f/v and w round it, the rest is slightly open */
function latinCues(ch: string, start: number, end: number): MouthCue[] {
  const l = ch.toLowerCase();
  const value: MouthShape = /[\s.,!?;:'"…、。！？「」()（）—-]/.test(l)
    ? "X"
    : l === "a"
      ? "D"
      : l === "e"
        ? "C"
        : l === "i" || l === "y"
          ? "B"
          : l === "o"
            ? "E"
            : l === "u" || l === "w"
              ? "F"
              : /[mbp]/.test(l)
                ? "A"
                : /[fv]/.test(l)
                  ? "G"
                  : l === "l"
                    ? "H"
                    : "B";
  return [{ start, end, value }];
}

/** ElevenLabs /with-timestamps alignment (one entry per character) → cues */
export function cuesFromAlignment(chars: string[], starts: number[], ends: number[]): MouthCue[] {
  const cues: MouthCue[] = [];
  let prev: MouthShape = "X";
  chars.forEach((ch, i) => {
    const part = kanaCues(ch, starts[i], ends[i] ?? starts[i], prev);
    prev = part[part.length - 1]?.value ?? prev;
    cues.push(...part);
  });
  const last = ends[ends.length - 1] ?? 0;
  cues.push({ start: last, end: last + 0.2, value: "X" });
  return tidy(cues);
}

type VvMora = { consonant: string | null; consonant_length: number | null; vowel: string; vowel_length: number };
type VvQuery = { accent_phrases: { moras: VvMora[]; pause_mora: VvMora | null }[]; speedScale: number; prePhonemeLength: number; postPhonemeLength: number };

const VV_VOWEL: Record<string, MouthShape> = { a: "D", i: "B", u: "F", e: "C", o: "E", N: "A", cl: "A", A: "B", I: "B", U: "B", E: "B", O: "B", pau: "X" };

/**
 * VOICEVOX audio_query → cues. Its lengths are in seconds at speedScale 1; the timeline is scaled to the real WAV
 * length so it stays in sync whatever speed or pre/post silence the engine applied.
 */
export function cuesFromVoicevox(query: VvQuery, audioSeconds: number): MouthCue[] {
  let t = query.prePhonemeLength;
  const raw: MouthCue[] = [{ start: 0, end: t, value: "X" }];
  const push = (len: number, value: MouthShape) => {
    raw.push({ start: t, end: t + len, value });
    t += len;
  };
  for (const ap of query.accent_phrases) {
    for (const m of ap.moras) {
      if (m.consonant && m.consonant_length) push(m.consonant_length, /^(m|b|p)/.test(m.consonant) ? "A" : /^(w|f|v)/.test(m.consonant) ? "F" : "B");
      push(m.vowel_length, VV_VOWEL[m.vowel] ?? "B");
    }
    if (ap.pause_mora) push(ap.pause_mora.vowel_length, "X");
  }
  push(query.postPhonemeLength, "X");
  const scale = t > 0 && audioSeconds > 0 ? audioSeconds / t : 1 / (query.speedScale || 1);
  return tidy(raw.map((c) => ({ start: c.start * scale, end: c.end * scale, value: c.value })));
}

/**
 * No timing from the engine (Kokoro, Piper, say): spread the kana / letters over the audio, with longer gaps at
 * punctuation. Leading/trailing silence isn't known, so this is only a rough match.
 */
export function estimateCues(text: string, audioSeconds: number): MouthCue[] {
  const chars = [...text.replace(/\s+/g, " ").trim()];
  const weight = (c: string) => (/[、,]/.test(c) ? 2.5 : /[。.!?！？]/.test(c) ? 4 : /[ゃゅょぁぃぅぇぉ]/.test(c) ? 0.4 : c === " " ? 0.6 : 1);
  const total = chars.reduce((n, c) => n + weight(c), 0) || 1;
  const lead = Math.min(0.1, audioSeconds * 0.05);
  const span = Math.max(0, audioSeconds - lead * 2);
  const cues: MouthCue[] = [{ start: 0, end: lead, value: "X" }];
  let t = lead;
  let prev: MouthShape = "X";
  for (const c of chars) {
    const len = (weight(c) / total) * span;
    const part: MouthCue[] = /[、。,.!?！？]/.test(c) ? [{ start: t, end: t + len, value: "X" }] : kanaCues(c, t, t + len, prev);
    prev = part[part.length - 1]?.value ?? prev;
    cues.push(...part);
    t += len;
  }
  cues.push({ start: t, end: audioSeconds, value: "X" });
  return tidy(cues);
}

/** Length of a PCM WAV in seconds (from the fmt and data chunks), or 0 if it isn't a WAV */
export function wavSeconds(buf: Buffer): number {
  if (buf.length < 44 || buf.toString("ascii", 0, 4) !== "RIFF") return 0;
  let off = 12;
  let byteRate = 0;
  while (off + 8 <= buf.length) {
    const id = buf.toString("ascii", off, off + 4);
    const size = buf.readUInt32LE(off + 4);
    if (id === "fmt ") byteRate = buf.readUInt32LE(off + 16);
    if (id === "data") return byteRate ? Math.min(size, buf.length - off - 8) / byteRate : 0;
    off += 8 + size + (size % 2);
  }
  return 0;
}
