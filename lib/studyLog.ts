import { prisma } from "@/lib/db";

/**
 * Study event log (StudyEvent): only for enrolled participants with a study day started; each event gets that day and
 * its condition. Never throws, so logging can't break the request it belongs to.
 */
export async function logStudyEvent(userId: string, type: "drill" | "tap", data: Record<string, unknown>): Promise<void> {
  try {
    const session = await prisma.studySession.findFirst({ where: { userId }, orderBy: { day: "desc" }, select: { day: true, condition: true } });
    if (!session) return;
    await prisma.studyEvent.create({ data: { userId, day: session.day, condition: session.condition, type, data: data as never } });
  } catch (e) {
    console.error("[study log]", e);
  }
}
