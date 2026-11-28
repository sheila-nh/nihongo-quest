import { connection } from "next/server";
import { currentAdminId, forbidden } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { movePattern, patternDetail, previewDraft, saveDraft, toDraft } from "@/lib/contentAdmin";

type Ctx = { params: Promise<{ slug: string }> };
const bad = (error: string, status = 400) => Response.json({ error }, { status });

export async function GET(_req: Request, ctx: Ctx) {
  await connection();
  if (!(await currentAdminId())) return forbidden();
  const detail = await patternDetail((await ctx.params).slug);
  return detail ? Response.json(detail) : bad("Pattern not found", 404);
}

/** Admin: save all fields and examples (the slug can't change: learners' progress and links use it) */
export async function PUT(req: Request, ctx: Ctx) {
  await connection();
  if (!(await currentAdminId())) return forbidden();
  const { slug } = await ctx.params;
  if (!(await prisma.pattern.findUnique({ where: { slug }, select: { id: true } }))) return bad("Pattern not found", 404);
  const draft = { ...toDraft(await req.json().catch(() => ({}))), slug };
  const check = await previewDraft(draft, false);
  if (check.errors.length) return Response.json({ error: check.errors[0], ...check }, { status: 400 });
  await saveDraft(draft, false);
  return Response.json({ ok: true });
}

/** Admin: { published: boolean } shows or hides it for learners; { move: -1 | 1 } reorders it within its level */
export async function PATCH(req: Request, ctx: Ctx) {
  await connection();
  if (!(await currentAdminId())) return forbidden();
  const { slug } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { published?: unknown; move?: unknown };
  if (typeof body.published === "boolean") {
    const r = await prisma.pattern.updateMany({ where: { slug }, data: { published: body.published, editedAt: new Date() } });
    return r.count ? Response.json({ ok: true }) : bad("Pattern not found", 404);
  }
  if (body.move === -1 || body.move === 1) return (await movePattern(slug, body.move)) ? Response.json({ ok: true }) : bad("Pattern not found", 404);
  return bad("Nothing to change.");
}

/** Admin: delete a pattern — only when no learner has practised it (otherwise hide it, which keeps their progress) */
export async function DELETE(_req: Request, ctx: Ctx) {
  await connection();
  if (!(await currentAdminId())) return forbidden();
  const { slug } = await ctx.params;
  const p = await prisma.pattern.findUnique({ where: { slug }, select: { id: true, _count: { select: { progress: true } } } });
  if (!p) return bad("Pattern not found", 404);
  if (p._count.progress > 0) return bad("Learners have practised this pattern. Hide it instead, which keeps their progress.");
  await prisma.pattern.delete({ where: { id: p.id } });
  return Response.json({ ok: true });
}
