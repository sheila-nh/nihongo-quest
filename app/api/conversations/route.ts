import { connection } from "next/server";
import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sanitizeSettings } from "@/lib/settings";
import { SCENARIOS } from "@/lib/scenarios";
import { toConversationDTO, toMessageDTO } from "@/lib/conversations";
import { nextTutorTurn } from "@/lib/tutor";
import { missionById, missionDTO, missionGroupFor, openingReply, pickMission } from "@/lib/missionEngine";
import { allowedStudySlugs, studyMissionFor } from "@/lib/studyPlan";
import type { Prisma } from "@prisma/client";

/**
 * The learner's most recent topic conversation, with its messages (or null). Pattern practice is only opened from
 * Yasashii mode, so it is never resumed here; otherwise the Conversation tab would come back without the topic picker.
 */
export async function GET() {
  await connection();
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const conv = await prisma.conversation.findFirst({
    where: { userId, mode: { not: "PATTERN" } },
    orderBy: { updatedAt: "desc" },
    include: { pattern: true, messages: { orderBy: { createdAt: "asc" }, take: 200 } },
  });
  if (!conv) return Response.json({ conversation: null, messages: [] });
  return Response.json({ conversation: toConversationDTO(conv), messages: conv.messages.map(toMessageDTO), mission: await missionDTO(conv) });
}

/** Start a new conversation (scenario, or pattern practice) and get Sakura's opening line */
export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const body = (await req.json().catch(() => ({}))) as { scenario?: string; patternSlug?: string; restart?: string };
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return unauthorized();
  const settings = sanitizeSettings(user.settings);

  // Restart: the same mission again from step 1, as a new attempt linked to the old one (which is kept as it was)
  const previous = body.restart
    ? await prisma.conversation.findFirst({ where: { id: body.restart, userId, missionId: { not: null } }, include: { pattern: true } })
    : null;
  if (body.restart && !previous) return Response.json({ error: "Conversation not found" }, { status: 404 });
  if (previous) body.patternSlug = previous.pattern?.slug ?? undefined;
  if (previous) body.scenario = previous.scenario;

  const pattern = body.patternSlug ? await prisma.pattern.findFirst({ where: { slug: body.patternSlug, published: true } }) : null;
  if (body.patternSlug && !pattern) return Response.json({ error: "Unknown pattern" }, { status: 404 });
  const scenario = SCENARIOS.some((s) => s.id === body.scenario) ? body.scenario! : settings.scenario;

  // During the study only the study patterns of the days started so far can be practised (topics open after day 5)
  const allowed = await allowedStudySlugs(userId);
  if (allowed && (!pattern || !allowed.has(pattern.slug))) {
    return Response.json({ error: "During the study, this opens after you finish day 5." }, { status: 403 });
  }

  // Roleplay topics and pattern practice are guided missions; Free talk and Ask Sakura stay open-ended
  const group = missionGroupFor(scenario, pattern?.slug);
  // Study participants always get the pattern's fixed scenario (the same for everyone)
  const studyMission = pattern && !previous ? await studyMissionFor(userId, pattern.slug) : null;
  const mission = previous ? missionById(previous.missionId) : studyMission ? missionById(studyMission) : group ? await pickMission(userId, group) : null;
  const conv = await prisma.conversation.create({
    data: {
      userId,
      mode: pattern ? "PATTERN" : "SCENARIO",
      scenario,
      level: settings.level,
      patternId: pattern?.id,
      missionId: mission?.id,
      missionState: mission ? { filled: [], tries: 0 } : undefined,
      restartedFrom: previous?.id,
    },
    include: { pattern: true },
  });
  if (mission) {
    const reply = await openingReply(mission);
    const msg = await prisma.message.create({ data: { conversationId: conv.id, role: "TUTOR", text: reply.japanese, reply: reply as unknown as Prisma.InputJsonValue } });
    return Response.json({ conversation: toConversationDTO(conv), messages: [toMessageDTO(msg)], mission: await missionDTO(conv) });
  }
  try {
    const msg = await nextTutorTurn(conv, settings);
    return Response.json({ conversation: toConversationDTO(conv), messages: [toMessageDTO(msg)] });
  } catch (err) {
    console.error("[conversations]", err);
    return Response.json(
      { conversation: toConversationDTO(conv), messages: [], error: "Sakura couldn't answer. Is Ollama running with the model pulled?" },
      { status: 502 },
    );
  }
}
