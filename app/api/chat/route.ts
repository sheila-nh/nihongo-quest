import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { recordActivity } from "@/lib/activity";
import { sanitizeSettings } from "@/lib/settings";
import { toMessageDTO } from "@/lib/conversations";
import { nextTutorTurn } from "@/lib/tutor";
import { missionTurn } from "@/lib/missionEngine";

/** Send the learner's message in a conversation and get Sakura's reply */
export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const body = (await req.json().catch(() => ({}))) as { conversationId?: string; text?: string; hintLevel?: number; responseMs?: number; spoken?: boolean };
  const text = body.text?.trim().slice(0, 1000);
  if (!body.conversationId || !text) return Response.json({ error: "conversationId and text are required" }, { status: 400 });

  const conv = await prisma.conversation.findFirst({ where: { id: body.conversationId, userId }, include: { pattern: true, user: true } });
  if (!conv) return Response.json({ error: "Conversation not found" }, { status: 404 });
  if (conv.completedAt) return Response.json({ error: "This scenario is finished. Start a new one to keep practising." }, { status: 409 });

  const [userMsg] = await Promise.all([
    prisma.message.create({ data: { conversationId: conv.id, role: "USER", text } }),
    recordActivity(userId, "messages"),
  ]);
  try {
    if (conv.missionId) {
      const hintLevel = Number.isInteger(body.hintLevel) ? Math.min(3, Math.max(1, body.hintLevel!)) : 1;
      const responseMs = Number.isFinite(body.responseMs) && body.responseMs! >= 0 ? Math.min(Math.round(body.responseMs!), 3_600_000) : null;
      const r = await missionTurn(conv, sanitizeSettings(conv.user.settings), { text, hintLevel, responseMs, spoken: typeof body.spoken === "boolean" ? body.spoken : undefined });
      return Response.json({ userMessage: toMessageDTO(userMsg), message: toMessageDTO(r.message), mission: r.mission });
    }
    const msg = await nextTutorTurn(conv, sanitizeSettings(conv.user.settings));
    return Response.json({ userMessage: toMessageDTO(userMsg), message: toMessageDTO(msg) });
  } catch (err) {
    console.error("[chat]", err);
    return Response.json(
      { userMessage: toMessageDTO(userMsg), error: "Sakura couldn't answer. Is Ollama running (`ollama serve`) with the model pulled?" },
      { status: 502 },
    );
  }
}
