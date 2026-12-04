import { connection } from "next/server";
import { STUDY_COUNTRIES, studyDates, studyModeOn } from "@/lib/study";

/** Public: is study mode on (the register form then asks for city and country)? */
export async function GET() {
  await connection();
  const d = await studyDates();
  // The study link enrols only while study mode is on and there are still five days left before the end date
  return Response.json({ studyMode: studyModeOn() && d.joinOpen, countries: STUDY_COUNTRIES, end: d.end, lastJoin: d.lastJoin });
}
