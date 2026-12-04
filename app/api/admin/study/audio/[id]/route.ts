import { currentAdminId, forbidden } from "@/lib/auth";
import { prisma } from "@/lib/db";

/** Admin: the recording of one spoken test answer (for the raters) */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await currentAdminId())) return forbidden();
  const { id } = await ctx.params;
  const a = await prisma.studyTestAnswer.findUnique({ where: { id }, select: { audio: true, audioMime: true, itemId: true, phase: true } });
  if (!a?.audio) return Response.json({ error: "No recording." }, { status: 404 });
  const mime = a.audioMime ?? "audio/webm";
  const ext = /wav/.test(mime) ? "wav" : /mp4|m4a/.test(mime) ? "m4a" : /ogg/.test(mime) ? "ogg" : "webm";
  return new Response(new Uint8Array(a.audio), {
    headers: { "Content-Type": mime, "Content-Disposition": `inline; filename="${a.phase}-${a.itemId}-${id}.${ext}"` },
  });
}
