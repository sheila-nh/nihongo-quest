/**
 * Which renderer shows Sakura (switch in .env like LLM_PROVIDER):
 *   • "local" (default): our three.js + VRM avatar (components/Avatar.tsx) with gestures, face parts and wardrobe
 *   • "perxona": Perxona Connect Kit <sv-presenter> (components/PerxonaStage.tsx) with our uploaded Sakura VRMs;
 *     Perxona does lip-sync, gestures and expressions from the audio + text we hand it
 */
import UPLOADED from "./perxonaAvatars.json";

export type AvatarEngine = "local" | "perxona";
export const AVATAR_ENGINE: AvatarEngine = process.env.AVATAR_ENGINE === "perxona" ? "perxona" : "local";

/** What the browser needs to start the presenter. Only the publishable key ever leaves the server. */
export type PerxonaConfig = {
  presenterUrl: string;
  connectKey: string;
  sceneId: string;
  /** Uploaded Sakura per outfit model file name (Sakura_04_04 → avatar id); `default` when the outfit has none */
  avatars: Record<string, string>;
};

export function perxonaConfig(): PerxonaConfig | null {
  const connectKey = process.env.PERXONA_CONNECT_PUBLISHABLE_KEY;
  if (AVATAR_ENGINE !== "perxona" || !connectKey) return null;
  return {
    presenterUrl: process.env.PERXONA_PRESENTER_URL || "https://cdn.perxona.ai/asia/prod/connect/latest/widget/entry/presenter.js",
    connectKey,
    // sova_default_transparent: our own stage backgrounds (café, Fuji…) show behind Sakura
    sceneId: process.env.PERXONA_SCENE_ID || "01M1JHG7TXY8E6AHH12VQYDQB8",
    // Every hair × outfit model uploaded with upload-vrm.sh (lib/perxonaAvatars.json); basic Sakura otherwise
    avatars: { ...(UPLOADED as Record<string, string>), default: process.env.PERXONA_AVATAR_ID || (UPLOADED as Record<string, string>).Sakura_01_01 },
  };
}

/**
 * Why the Perxona presenter must not load right now, or null when it may. Perxona doesn't stop at the free credits:
 * usage past the quota is billed pay-as-you-go. So before handing the browser the config we read the organisation's
 * credit meter (Secret key, server only), cached for 5 minutes, and fail closed:
 *   • "paused": PERXONA_PAUSED=true (manual switch)
 *   • "credits": quota used up, or the meter can't be read (no Secret key, network error)
 * Perxona refreshes its meter about every 10 minutes, so a few credits past the quota are still possible.
 */
export type PerxonaPause = "paused" | "credits";
let creditCache: { at: number; value: PerxonaPause | null } | null = null;
const CREDIT_TTL_MS = 5 * 60_000;

/**
 * PERXONA_UNLIMITED_UNTIL=YYYY-MM-DD: the organisers lifted the credit limit for an event (the extended hackathon
 * competition and judging, until 20 Dec 2026), although the meter still shows the quota as used. Until the end of that day in
 * Japan time the credit check is skipped; afterwards the guard is back on by itself, so a forgotten setting can't
 * run up pay-as-you-go charges.
 */
function creditLimitLifted(): boolean {
  const until = process.env.PERXONA_UNLIMITED_UNTIL;
  if (!until || !/^\d{4}-\d{2}-\d{2}$/.test(until)) return false;
  return Date.now() < new Date(`${until}T23:59:59+09:00`).getTime();
}

export async function perxonaPause(): Promise<PerxonaPause | null> {
  if (process.env.PERXONA_PAUSED === "true") return "paused";
  if (creditLimitLifted()) return null;
  if (creditCache && Date.now() - creditCache.at < CREDIT_TTL_MS) return creditCache.value;
  let value: PerxonaPause | null = "credits";
  const secret = process.env.PERXONA_CONNECT_SECRET_KEY;
  if (secret) {
    try {
      const base = process.env.PERXONA_API_BASE || "https://console.perxona.ai/asia/api/v1/connect";
      const res = await fetch(`${base}/credit`, { headers: { "X-Connect-Key": secret }, signal: AbortSignal.timeout(5000), cache: "no-store" });
      if (res.ok) {
        const c = (await res.json()) as { remaining_credit_points?: number; is_quota_exceeded?: boolean };
        value = c.is_quota_exceeded || (c.remaining_credit_points ?? 0) <= 0 ? "credits" : null;
      } else console.warn("[perxona] credit check", res.status);
    } catch (err) {
      console.warn("[perxona] credit check failed:", err instanceof Error ? err.message : err);
    }
  }
  creditCache = { at: Date.now(), value };
  return value;
}
