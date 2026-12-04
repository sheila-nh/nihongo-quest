import { currentUserId, unauthorized } from "@/lib/auth";
import { logStudyEvent } from "@/lib/studyLog";

const REGIONS = new Set(["headTop", "face", "hand", "body"]);

/** POST { type: "tap", region } — a study participant tapped Sakura (logged with the day and condition) */
export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const body = (await req.json().catch(() => ({}))) as { type?: string; region?: string };
  if (body.type !== "tap" || !REGIONS.has(String(body.region))) return Response.json({ error: "Bad event." }, { status: 400 });
  await logStudyEvent(userId, "tap", { region: body.region });
  return Response.json({ ok: true });
}
