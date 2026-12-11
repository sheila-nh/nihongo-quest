import { createHash, randomInt } from "node:crypto";
import { prisma } from "@/lib/db";

/**
 * Research study mode (docx chapter 20). Switched on with STUDY_MODE=on (Vercel env, after hackathon judging ends).
 * Only accounts created while it is on are enrolled; existing accounts, including the demo account, keep the normal app.
 */
export function studyModeOn(): boolean {
  return process.env.STUDY_MODE === "on";
}

export const STUDY_COUNTRIES = ["Japan", "Indonesia", "Other"] as const;
export type StudySite = "JP" | "ID" | "OTHER";

export function siteFor(country: string): StudySite {
  return country === "Japan" ? "JP" : country === "Indonesia" ? "ID" : "OTHER";
}

/** Where a participant is in the onboarding: verify email → consent → screening → ready (or ineligible) */
export type StudyStage = "none" | "verify" | "consent" | "screening" | "ready" | "ineligible";

type Participant = { emailVerifiedAt: Date | null; consentAt: Date | null; eligible: boolean | null };

export function stageOf(p: Participant | null): StudyStage {
  if (!p) return "none";
  if (!p.emailVerifiedAt) return "verify";
  if (!p.consentAt) return "consent";
  if (p.eligible === null) return "screening";
  return p.eligible ? "ready" : "ineligible";
}

// ---------- Email confirmation code ----------

export const CODE_TTL_MS = 15 * 60_000;
export const CODE_MAX_ATTEMPTS = 5;
export const RESEND_COOLDOWN_MS = 60_000;

export const hashCode = (userId: string, code: string) => createHash("sha256").update(`${userId}:${code}`).digest("hex");
export const newCode = () => String(randomInt(0, 1_000_000)).padStart(6, "0");

// ---------- Screening ----------

export const JAPANESE_LEVELS = ["none", "little", "n5", "n4", "n3plus"] as const;
export const ENGLISH_READING = ["comfortable", "ok", "difficult"] as const;
export type Screening = { japaneseLevel: (typeof JAPANESE_LEVELS)[number]; englishReading: (typeof ENGLISH_READING)[number] };

/**
 * Everyone who consents is included (decided 11 Dec 2026, too few participants): the screening answers (Japanese level,
 * English reading) are still stored and exported, so N3+ or weak English readers can be filtered out in the analysis.
 * Earlier rule: JP/ID only, up to JLPT N4, English reading not "difficult".
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- kept for the old rule's call sites; everyone is eligible now
export function isEligible(s: Screening, site: string): boolean {
  return true;
}

/** User.cohort of researcher test accounts: kept usable, but not counted for groups and left out of every export */
export const TEST_COHORT = "test";
export const notTestUser = { OR: [{ cohort: null }, { cohort: { not: TEST_COHORT } }] };

/** Next schedule group (1–4) within the site, in turn, so each site is spread evenly over the groups (test accounts not counted) */
export async function nextGroup(site: string): Promise<number> {
  const n = await prisma.studyParticipant.count({ where: { site, eligible: true, user: notTestUser } });
  return (n % 4) + 1;
}

/** Create a new code, store its hash and email it. Returns false while the resend cooldown is running. */
export async function sendStudyCode(userId: string): Promise<boolean> {
  const p = await prisma.studyParticipant.findUnique({ where: { userId }, include: { user: { select: { name: true, email: true } } } });
  if (!p) return false;
  if (p.codeSentAt && Date.now() - p.codeSentAt.getTime() < RESEND_COOLDOWN_MS) return false;
  const code = newCode();
  await prisma.studyParticipant.update({
    where: { userId },
    data: { codeHash: hashCode(userId, code), codeExpiresAt: new Date(Date.now() + CODE_TTL_MS), codeAttempts: 0, codeSentAt: new Date() },
  });
  const { sendMail, codeEmail } = await import("@/lib/mailer");
  const mail = codeEmail(p.user.name, code);
  await sendMail(p.user.email, mail.subject, mail.text);
  return true;
}

// ---------- Study period ----------

/** Last study day shown to participants (Japan date). Five consecutive daily sessions, so the last day to join is 4 days earlier. */
export const STUDY_END_DATE = process.env.STUDY_END_DATE || "2026-12-15";
/** Optional later closing date for the app itself (env only; the date shown in the app stays STUDY_END_DATE) */
export const STUDY_CLOSE_DATE = process.env.STUDY_CLOSE_DATE || STUDY_END_DATE;

export async function studyDates() {
  const { dayKey, shiftDay } = await import("@/lib/activity");
  const today = dayKey();
  const close = STUDY_CLOSE_DATE > STUDY_END_DATE ? STUDY_CLOSE_DATE : STUDY_END_DATE;
  // Three daily sessions (the 3-day challenge): the last day to join is 2 days before the close
  const joinUntil = shiftDay(close, -2);
  // end / lastJoin = the dates shown; joinOpen / open = what the app enforces
  return { today, end: STUDY_END_DATE, lastJoin: shiftDay(STUDY_END_DATE, -2), close, joinOpen: today <= joinUntil, open: today <= close };
}

/** "15 December 2026" */
export const prettyDate = (key: string) => new Date(`${key}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
