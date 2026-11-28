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
