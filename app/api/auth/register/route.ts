import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import { sendStudyCode, siteFor, studyDates, studyModeOn } from "@/lib/study";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { name?: string; email?: string; password?: string; study?: boolean; city?: string; country?: string };
  const name = body.name?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";

  if (!name || name.length > 60) return Response.json({ error: "Please enter your name." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "Please enter a valid email." }, { status: 400 });
  if (password.length < 8) return Response.json({ error: "Password must be at least 8 characters." }, { status: 400 });

  // Study mode: city of residence is required; the account is enrolled and must confirm its email. Every participant
  // lives in Japan (decided 8 Dec 2026: no country question, which some read as nationality), so country = Japan
  // Only the study link (/join) enrols, and only while STUDY_MODE=on; /register always creates a normal account
  const study = body.study === true && studyModeOn() && (await studyDates()).joinOpen;
  const city = body.city?.trim() ?? "";
  const country = "Japan";
  if (study && (!city || city.length > 80)) return Response.json({ error: "Please enter the city you live in." }, { status: 400 });

  if (await prisma.user.findUnique({ where: { email } })) {
    return Response.json({ error: "An account with this email already exists." }, { status: 409 });
  }
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: await bcrypt.hash(password, 10),
      settings: DEFAULT_SETTINGS,
      ...(study ? { study: { create: { city, country, site: siteFor(country) } } } : {}),
    },
  });
  if (study) await sendStudyCode(user.id).catch((e) => console.error("[study] code email failed:", e));
  return Response.json({ ok: true, study }, { status: 201 });
}
