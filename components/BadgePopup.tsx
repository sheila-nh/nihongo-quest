"use client";

import { useEffect, useState } from "react";
import type { BadgeStateDTO } from "@/lib/wardrobe";
import { WARDROBE } from "@/lib/wardrobe";
import Confetti from "./Confetti";
import WardrobeIcon from "./WardrobeIcon";

/** Badges with artwork in public/img/badges/<id>.webp (the rest show their emoji) */
export const BADGE_ART = new Set(["first-hello", "first-correct", "first-pattern", "starter-clear", "phrase-bloom", "hard-worker", "chatterbox", "explorer", "collector", "streak-3", "streak-7", "master"]);

/**
 * "Badge unlocked!" pop-up with confetti, shown when a badge unlocks during a session. Offers the badge's wardrobe
 * reward for Sakura right away (claiming also puts it on her).
 */
export default function BadgePopup({ badge, onClose, onClaim }: { badge: BadgeStateDTO; onClose: () => void; onClaim: (itemId: string, wear: boolean) => Promise<void> }) {
  const reward = WARDROBE.find((i) => i.badgeId === badge.id);
  const [claiming, setClaiming] = useState(false);
  /** null = not claimed yet · "worn" = claimed and put on · "saved" = claimed, kept in the wardrobe */
  const [claimed, setClaimed] = useState<null | "worn" | "saved">(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const claim = async (wear: boolean) => {
    if (!reward) return;
    setClaiming(true);
    try {
      await onClaim(reward.id, wear);
      setClaimed(wear ? "worn" : "saved");
    } finally {
      setClaiming(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40 grid place-items-center bg-[rgb(61_43_38/0.45)] p-4" onClick={onClose} role="dialog" aria-modal aria-label={`Badge unlocked: ${badge.title}`}>
        <div
          className="pop w-full max-w-sm rounded-3xl border-[1.5px] border-[var(--pink)] bg-gradient-to-b from-white to-[var(--accent-soft)] p-5 text-center shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent)]">Badge unlocked!</p>
          <p className="jp text-lg font-extrabold text-[var(--accent)]">バッジゲット！</p>
          {BADGE_ART.has(badge.id) ? (
            // eslint-disable-next-line @next/next/no-img-element -- small static artwork
            <img src={`/img/badges/${badge.id}.webp`} alt="" className="badge-pop mx-auto my-3 h-48 w-48 drop-shadow-[0_6px_10px_rgb(91_67_57/0.3)]" />
          ) : (
            <p className="badge-pop my-4 text-7xl">{badge.icon}</p>
          )}
          <p className="text-xl font-extrabold">{badge.title}</p>
          <p className="jp text-sm text-[var(--accent)]">{badge.jp}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">{badge.desc}</p>
          {reward && (
            <div className="mt-3 rounded-2xl border-[1.5px] border-dashed border-[var(--pink)] bg-white/80 px-3 py-2 text-sm">
              <p className="flex items-center justify-center gap-2 font-semibold">
                🎁 New for Sakura: <WardrobeIcon id={reward.id} icon={reward.icon} className="h-10 w-10" /> {reward.name}
              </p>
              {claimed === "worn" && <p className="text-xs text-[var(--muted)]">She&apos;s wearing it now ✨ Change her look any time in <b>👤 My profile → 👗 Sakura&apos;s wardrobe</b> (tap your profile icon, top right).</p>}
              {claimed === "saved" && <p className="text-xs text-[var(--muted)]">Saved ✓ Put it on any time in <b>👤 My profile → 👗 Sakura&apos;s wardrobe</b> (tap your profile icon, top right).</p>}
              {!claimed && <p className="text-xs text-[var(--muted)]">Put it on Sakura now, or save it for later. You can find all her items in <b>👤 My profile → 👗 Sakura&apos;s wardrobe</b>.</p>}
            </div>
          )}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {reward && !claimed ? (
              <>
                <button onClick={() => void claim(true)} disabled={claiming} className="btn-primary btn-pink">
                  {claiming ? "…" : "👗 Wear it now"}
                </button>
                <button onClick={() => void claim(false)} disabled={claiming} className="btn">
                  Save for later
                </button>
              </>
            ) : (
              <button onClick={onClose} className="btn-primary btn-pink">
                Great, thanks!
              </button>
            )}
          </div>
        </div>
      </div>
      <Confetti key={badge.id} />
    </>
  );
}
