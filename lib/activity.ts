import { prisma } from "./db";

/** Local calendar day "YYYY-MM-DD" (server time zone, i.e. Japan for a local install) */
export function dayKey(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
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
