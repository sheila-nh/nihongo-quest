import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { explainMistake } from "@/lib/llm";
import { buildDrill } from "@/lib/phrases";
import { toRomajiPlain } from "@/lib/japanese";
import { sanitizeSettings } from "@/lib/settings";

/** Sakura explains why a drill answer was wrong */
export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const { slug } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { item?: string; answer?: string };
  const [p, user] = await Promise.all([prisma.pattern.findFirst({ where: { slug, published: true } }), prisma.user.findUnique({ where: { id: userId } })]);
  if (!p || !user || !body.item) return Response.json({ error: "Not found" }, { status: 404 });
  const d = buildDrill(p, body.item);
  if (!d) return Response.json({ error: "Unknown drill item" }, { status: 400 });
  const register = sanitizeSettings(user.settings).register;
  try {
    const other = register === "polite" ? "casual" : "polite";
    const [romaMain, romaOther] = await Promise.all([toRomajiPlain(d.answer[register]), toRomajiPlain(d.answer[other])]);
    const explanation = await explainMistake(
      `Pattern: ${p.title} (${p.meaning}). Task: "${d.cue}" using ${d.pieces.map((x) => x.form).join(" and ")}.\n` +
        `Correct ${register} answer: ${d.answer[register]} (romaji: ${romaMain})\n` +
        `Also accepted, ${other}: ${d.answer[other]} (romaji: ${romaOther})\n` +
        `Student wrote: ${String(body.answer ?? "").slice(0, 200)}`,
    );
    return Response.json({ explanation });
  } catch (err) {
    console.error("[explain]", err);
    return Response.json({ error: "Sakura couldn't explain right now." }, { status: 502 });
  }
}
