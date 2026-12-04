import { connection } from "next/server";
import { currentAdminId, forbidden } from "@/lib/auth";
import { studyParticipants } from "@/lib/studyAdmin";
import { studyModeOn } from "@/lib/study";

/** Admin: study participants with progress and whether they look stuck */
export async function GET() {
  await connection();
  if (!(await currentAdminId())) return forbidden();
  return Response.json({ studyMode: studyModeOn(), participants: await studyParticipants() });
}
