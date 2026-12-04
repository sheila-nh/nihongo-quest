import { currentUserId, unauthorized } from "@/lib/auth";
import { sendStudyCode } from "@/lib/study";

/** Send a new email code (at most once a minute) */
export async function POST() {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  try {
    const sent = await sendStudyCode(userId);
    if (!sent) return Response.json({ error: "Please wait a minute before asking for a new code." }, { status: 429 });
    return Response.json({ ok: true });
  } catch (e) {
    console.error("[study] code email failed:", e);
    return Response.json({ error: "The email couldn't be sent. Please try again later." }, { status: 502 });
  }
}
