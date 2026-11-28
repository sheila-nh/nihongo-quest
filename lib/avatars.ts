/** Profile icons sliced from img/*profile icon.jpeg into public/img/avatars/{f,m}-01..16.webp */
export type Gender = "female" | "male" | "other";
export const GENDERS: [Gender, string][] = [
  ["female", "Female"],
  ["male", "Male"],
  ["other", "Prefer not to say"],
];

const ids = (p: "f" | "m") => Array.from({ length: 16 }, (_, i) => `${p}-${String(i + 1).padStart(2, "0")}`);
export const AVATARS = { female: ids("f"), male: ids("m") };

export const isAvatarId = (v: unknown): v is string => typeof v === "string" && /^[fm]-(0[1-9]|1[0-6])$/.test(v);
export const isGender = (v: unknown): v is Gender => v === "female" || v === "male" || v === "other";
export const avatarUrl = (id: string) => `/img/avatars/${id}.webp`;
