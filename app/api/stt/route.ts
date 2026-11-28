import { currentUserId, unauthorized } from "@/lib/auth";
import { transcribeJapanese } from "@/lib/stt";
import { matchSpeech } from "@/lib/match";
import { toRomaji, toRuby } from "@/lib/japanese";

const MAX_BYTES = 5 * 1024 * 1024; // ~ a minute of compressed audio

/**
 * Transcribe a short Japanese recording.
 * Form fields: audio (file), prompt? (vocabulary hint — never the full answer), target? (sentence to score against).
 */
export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const form = await req.formData().catch(() => null);
  const file = form?.get("audio");
  if (!(file instanceof File) || !file.size) return Response.json({ error: "audio is required" }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "Recording too long" }, { status: 413 });
  const prompt = typeof form?.get("prompt") === "string" ? (form!.get("prompt") as string) : undefined;
  const target = typeof form?.get("target") === "string" ? (form!.get("target") as string).slice(0, 300) : undefined;
  // Mission answers: phrases the learner was shown (example + hint phrases), for a "Did you mean…?" suggestion
  const suggest = (() => {
    try {
      const v = JSON.parse(String(form?.get("suggest") ?? "[]"));
      return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 10).map((x) => x.slice(0, 120)) : [];
    } catch {
      return [];
    }
  })();

  try {
    // No hint for shadowing: hinting the sentence itself would inflate the match score
    const text = await transcribeJapanese(Buffer.from(await file.arrayBuffer()), file.type || "audio/webm", prompt);
    // STT_DEBUG_DIR (local only): keep each recording + hint + transcript to compare recognition settings offline
    if (process.env.STT_DEBUG_DIR) {
      const { writeFile, mkdir } = await import("node:fs/promises");
      const base = `${process.env.STT_DEBUG_DIR}/${Date.now()}`;
      await mkdir(process.env.STT_DEBUG_DIR, { recursive: true });
      await writeFile(`${base}.webm`, Buffer.from(await file.arrayBuffer()));
      await writeFile(`${base}.json`, JSON.stringify({ mime: file.type, hint: prompt ?? null, target: target ?? null, text }));
    }
    console.info(`[stt] ${file.type || "?"} ${Math.round(file.size / 1024)} KB hint=${JSON.stringify(prompt ?? "")} → ${JSON.stringify(text)}`);
    const match = target && text ? await matchSpeech(target, text) : null;
    // Beginners can't read the kanji a recogniser writes: also send kana and romaji, the client shows the one that
    // matches the learner's script setting
    const [ruby, romaji] = text ? await Promise.all([toRuby(text), toRomaji(text)]) : [[], ""];
    const kana = ruby.map((s) => s.reading ?? s.text).join("");
    // Closest shown phrase by kana similarity: offered (never applied) when close but not already what was heard
    let suggestion: { text: string; kana: string; romaji: string; score: number } | null = null;
    if (text && suggest.length) {
      const scored = await Promise.all(suggest.map(async (p) => ({ p, score: (await matchSpeech(p, text)).score })));
      const best = scored.sort((a, b) => b.score - a.score)[0];
      if (best && best.score >= 0.6 && best.score < 0.97) {
        const [r, rr] = await Promise.all([toRuby(best.p), toRomaji(best.p)]);
        suggestion = { text: best.p, kana: r.map((s) => s.reading ?? s.text).join(""), romaji: rr, score: Math.round(best.score * 100) / 100 };
      }
    }
    return Response.json({ text, kana, romaji, match, suggestion });
  } catch (err) {
    console.error("[stt]", err);
    return Response.json({ error: "Speech recognition isn't available. Is whisper.cpp installed (`brew install whisper.cpp`) and the model downloaded (`npm run stt-model`)?" }, { status: 500 });
  }
}
