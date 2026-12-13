import { connection } from "next/server";
import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { render } from "@/lib/japanese";
import { drillFor, randomDrill } from "@/lib/phrases";
import type { DrillDTO } from "@/lib/phraseTypes";

/** A new drill prompt. The expected answer stays on the server (checked in /check). */
export async function GET(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  await connection();
  if (!(await currentUserId())) return unauthorized();
  const { slug } = await ctx.params;
  const p = await prisma.pattern.findFirst({ where: { slug, published: true } });
  if (!p) return Response.json({ error: "Not found" }, { status: 404 });
  const params = new URL(req.url).searchParams;
  // seen = items already shown this round (sent by the client) — they aren't repeated until every item has appeared
  // want = a lesson kotoba the round starts with (each twice); otherwise the next item from the shuffled deck
  const want = params.get("want");
  const d = (want ? drillFor(p, want) : null) ?? randomDrill(p, params.get("exclude") ?? undefined, params.getAll("seen").slice(0, 50));
  if (!d) return Response.json({ error: "No drill items for this pattern" }, { status: 500 });
  const dto: DrillDTO = {
    item: d.item,
    cue: d.cue,
    pieces: await Promise.all(d.pieces.map(async (pc) => ({ ...pc, rendered: await render(pc.form) }))),
  };
  return Response.json(dto);
}
