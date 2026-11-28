import { connection } from "next/server";
import { currentUserId, unauthorized } from "@/lib/auth";
import { missionProgress } from "@/lib/missionEngine";

/** Stars per topic / pattern: how many of its scenarios the learner has completed */
export async function GET() {
  await connection();
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  return Response.json({ progress: await missionProgress(userId) });
}
