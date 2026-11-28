/**
 * Phones get lighter 3D: model copies with textures capped at 1024 px (public/models/lite, built by
 * `npm run models:lite`) and a lower render resolution. Desktop keeps the full-quality models.
 */
export function isPhone(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(max-width: 767px), (pointer: coarse) and (max-width: 1024px)").matches;
}

/** /models/Sakura_01_01.vrm → /models/lite/Sakura_01_01.vrm on phones */
export function modelSrc(url: string): string {
  return isPhone() && /^\/models\/[^/]+\.vrm$/.test(url) ? url.replace("/models/", "/models/lite/") : url;
}

/** Render resolution: phones draw at most 1.5 device pixels per CSS pixel (sharp enough, much less GPU work) */
export function renderPixelRatio(): number {
  return Math.min(window.devicePixelRatio || 1, isPhone() ? 1.5 : 2);
}
