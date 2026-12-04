/* eslint-disable @next/next/no-img-element -- small static icons */

/** Round artwork per wardrobe item (public/img/wardrobe/<id>.webp, cropped from img/Logo/); the emoji is the fallback */
const ART = new Set([
  "bg-park", "bg-cafe", "bg-fuji",
  "hair-buns", "hair-bob", "hair-twintails",
  "outfit-pink", "outfit-qipao", "outfit-yukata",
  "acc-glasses", "acc-catears", "acc-witchhat",
]);

export default function WardrobeIcon({ id, icon, className = "h-8 w-8", dim = false }: { id: string; icon: string; className?: string; dim?: boolean }) {
  if (!ART.has(id)) return <span className={`${dim ? "opacity-35 grayscale" : ""}`}>{icon}</span>;
  return <img src={`/img/wardrobe/${id}.webp`} alt="" className={`inline-block shrink-0 drop-shadow-[0_2px_3px_rgb(91_67_57/0.25)] ${dim ? "opacity-45 grayscale" : ""} ${className}`} />;
}
