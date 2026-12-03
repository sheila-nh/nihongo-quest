/**
 * Lighter 3D: every device loads model copies with textures capped at 1024 px (public/models/lite, built by
 * `npm run models:lite`): about 4–5 MB gzipped instead of 10–12 MB, with no visible difference at stage size (checked
 * on a 2× desktop screen). Phones also render at a lower resolution. If a lite copy is missing, the original loads.
 */
export function isPhone(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(max-width: 767px), (pointer: coarse) and (max-width: 1024px)").matches;
}

/**
 * Where the lite models live: this app's /models/lite by default, or a CDN / bucket such as Cloudflare R2 when
 * NEXT_PUBLIC_MODEL_BASE_URL is set (e.g. https://pub-xxxx.r2.dev → https://pub-xxxx.r2.dev/lite/Sakura_01_01.vrm).
 * Upload them with scripts/upload-models-hf.sh (Hugging Face, pre-gzipped: set NEXT_PUBLIC_MODEL_GZ=true) or
 * scripts/upload-models.sh (R2). Read at build time (NEXT_PUBLIC_), so redeploy after changing them.
 */
const MODEL_BASE = (process.env.NEXT_PUBLIC_MODEL_BASE_URL || "").replace(/\/+$/, "");
/** "true" when the files at MODEL_BASE are pre-gzipped *.vrm.gz (Hugging Face: no server-side compression) */
const MODEL_GZ = process.env.NEXT_PUBLIC_MODEL_GZ === "true";

/** /models/Sakura_01_01.vrm → /models/lite/Sakura_01_01.vrm, or <MODEL_BASE>/lite/Sakura_01_01.vrm (all devices) */
export function modelSrc(url: string): string {
  const m = url.match(/^\/models\/([^/]+\.vrm)$/);
  if (!m) return url;
  return MODEL_BASE ? `${MODEL_BASE}/lite/${m[1]}${MODEL_GZ ? ".gz" : ""}` : `/models/lite/${m[1]}`;
}

/** Render resolution: phones draw at most 1.5 device pixels per CSS pixel (sharp enough, much less GPU work) */
export function renderPixelRatio(): number {
  return Math.min(window.devicePixelRatio || 1, isPhone() ? 1.5 : 2);
}
