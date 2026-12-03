import { NextRequest, NextResponse } from "next/server";
import { synthesize } from "@/lib/tts";
import { speechCues } from "@/lib/lipsync";

export async function POST(req: NextRequest) {
  const { text, slow, lang, cues } = (await req.json().catch(() => ({}))) as { text?: string; slow?: boolean; lang?: string; cues?: boolean };
  const clean = text?.trim().slice(0, 1000);
  if (!clean) return NextResponse.json({ error: "text is required" }, { status: 400 });
  try {
    const speech = await synthesize(clean, !!slow, lang === "en" ? "en" : "ja");
    if (cues) {
      // Audio + timed mouth shapes (LIPSYNC: engine mora timing, Rhubarb or an estimate; null = volume lip-sync)
      return NextResponse.json({
        audio: speech.audio.toString("base64"),
        mimeType: speech.mimeType,
        cues: await speechCues(speech.audio, speech.mimeType, clean, speech.cues),
      });
    }
    return new Response(new Uint8Array(speech.audio), {
      headers: { "Content-Type": speech.mimeType, "X-TTS-Provider": speech.provider, "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("[tts]", err);
    return NextResponse.json({ error: "TTS failed" }, { status: 500 });
  }
}
