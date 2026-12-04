import { prisma } from "./db";

/**
 * Calendar day "YYYY-MM-DD" in Japan time (Asia/Tokyo) for every user, whatever the server's time zone (UTC on
 * Vercel): streaks, the activity calendar and the study's one-session-a-day rule all change day at midnight JST.
 */
const TOKYO = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit" });
export function dayKey(d = new Date()): string {
  return TOKYO.format(d);
}

/** The day key `delta` days before/after `key` (pure calendar arithmetic) */
export function shiftDay(key: string, delta: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + delta)).toISOString().slice(0, 10);
}

/** Count one practice action for today (drill answer or chat message); never fails the request */
export async function recordActivity(userId: string, kind: "drills" | "messages") {
  const day = dayKey();
  await prisma.activityDay
    .upsert({
      where: { userId_day: { userId, day } },
      create: { userId, day, [kind]: 1 },
      update: { [kind]: { increment: 1 } },
    })
    .catch((e) => console.error("[activity]", e));
}
