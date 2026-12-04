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
export default function BadgePopup({ badge, onClose, onClaim }: { badge: BadgeStateDTO; onClose: () => void; onClaim: (itemId: string) => Promise<void> }) {
  const reward = WARDROBE.find((i) => i.badgeId === badge.id);
  const [claiming, setClaiming] = useState(false);
  const [claimed, setClaimed] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const claim = async () => {
    if (!reward) return;
    setClaiming(true);
    try {
      await onClaim(reward.id);
      setClaimed(true);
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
              {claimed && <p className="text-xs text-[var(--muted)]">She&apos;s wearing it now ✨ (change it any time in your profile)</p>}
            </div>
          )}
          <div className="mt-4 flex justify-center gap-2">
            {reward && !claimed && (
              <button onClick={claim} disabled={claiming} className="btn-primary btn-pink">
                {claiming ? "…" : `🎁 Claim ${reward.name.toLowerCase()}`}
              </button>
            )}
            <button onClick={onClose} className={reward && !claimed ? "btn" : "btn-primary btn-pink"}>
              {reward && !claimed ? "Later" : "やったね！"}
            </button>
          </div>
        </div>
      </div>
      <Confetti key={badge.id} />
    </>
  );
}
