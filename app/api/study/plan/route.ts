import { connection } from "next/server";
import { currentUserId, unauthorized } from "@/lib/auth";
import { studyPlan } from "@/lib/studyPlan";

/** The participant's five-day plan with day statuses and task progress (null outside the study) */
export async function GET() {
  await connection();
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  return Response.json({ plan: await studyPlan(userId) });
}
