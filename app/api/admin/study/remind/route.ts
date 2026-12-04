import { currentAdminId, forbidden } from "@/lib/auth";
import { sendStudyReminder } from "@/lib/studyAdmin";

/** Admin: email a friendly reminder to one participant (sent by hand, never automatically) */
export async function POST(req: Request) {
  if (!(await currentAdminId())) return forbidden();
  const { userId } = (await req.json().catch(() => ({}))) as { userId?: string };
  if (!userId) return Response.json({ error: "Missing userId." }, { status: 400 });
  try {
    const r = await sendStudyReminder(userId);
    return "error" in r ? Response.json(r, { status: 400 }) : Response.json(r);
  } catch (e) {
    console.error("[study remind]", e);
    return Response.json({ error: "The email couldn't be sent." }, { status: 502 });
  }
}
