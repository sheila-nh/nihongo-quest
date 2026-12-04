import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * POST { action: "leave" | "delete" } — the person said "No thanks" on the consent page. Without consent nothing about
 * the study is kept: "leave" removes the study enrolment (city, screening) and leaves a normal account; "delete" deletes
 * the whole account. Only possible before consent was given.
 */
export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const { action } = (await req.json().catch(() => ({}))) as { action?: string };
  if (action !== "leave" && action !== "delete") return Response.json({ error: "Unknown action." }, { status: 400 });
  const p = await prisma.studyParticipant.findUnique({ where: { userId }, select: { consentAt: true } });
  if (!p) return Response.json({ error: "Not in the study." }, { status: 404 });
  if (p.consentAt) return Response.json({ error: "Consent was already given." }, { status: 400 });
  if (action === "delete") await prisma.user.delete({ where: { id: userId } });
  else await prisma.studyParticipant.delete({ where: { userId } });
  return Response.json({ ok: true });
}
