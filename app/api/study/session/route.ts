import { currentUserId, unauthorized } from "@/lib/auth";
import { startStudyDay } from "@/lib/studyPlan";

/** Start a study day (if it is open) */
export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const { day } = (await req.json().catch(() => ({}))) as { day?: number };
  if (!Number.isInteger(day)) return Response.json({ error: "Missing day." }, { status: 400 });
  const r = await startStudyDay(userId, day!, req.headers.get("user-agent") ?? "");
  return "error" in r ? Response.json(r, { status: 400 }) : Response.json(r);
}
