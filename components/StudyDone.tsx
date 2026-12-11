"use client";

import { useEffect, useRef } from "react";
import type { AppApi } from "./useApp";
import Confetti from "./Confetti";

/**
 * Shown when a participant finishes day 5: the study tasks are over, what happens next (the researcher emails them
 * about the short chat), and that further learning is optional. "Continue learning" opens the
 * normal app; a small banner (StudyDoneBanner) keeps the message on Home afterwards.
 */
export default function StudyDone({ api, onContinue }: { api: AppApi; onContinue: () => void }) {
  const said = useRef(false);
  const sayRef = useRef(api.say);
  useEffect(() => {
    if (said.current) return;
    said.current = true;
    sayRef.current("おつかれさまでした！ You finished the study. Thank you so much! 🌸");
    api.gesture("cheer");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the screen opens
  }, []);
  return (
    <div className="scroll-soft min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-5">
      <div className="pop mx-auto max-w-lg rounded-3xl border-[1.5px] border-[var(--pink)] bg-gradient-to-b from-white to-[var(--accent-soft)] p-5 text-center shadow-sm">
        <p className="text-4xl">🎉</p>
        <p className="jp text-xl font-extrabold text-[var(--accent)]">おつかれさまでした！</p>
        <p className="text-lg font-extrabold">You&apos;ve finished the study</p>
        <p className="mt-1 text-sm text-[var(--muted)]">All your study days are done. Thank you very much for taking part!</p>

        <div className="mt-4 space-y-2 text-left text-sm">
          <p className="rounded-2xl bg-white/90 px-3 py-2">
            <b>💬 What happens next:</b> the researcher will email you{api.user?.email ? <> at <b className="break-all">{api.user.email}</b></> : null} in the next few days to arrange a <b>short chat (about 10 minutes)</b> about your experience.
          </p>
          <p className="rounded-2xl bg-white/90 px-3 py-2">
            <b>✅ Nothing else to do in the app.</b> Every lesson, conversation topic and free talk is now open. Keep learning with Sakura if you like: it&apos;s completely <b>optional</b> and not part of the study.
          </p>
        </div>

        <button onClick={onContinue} className="btn-primary btn-pink mt-4">
          🌸 Continue learning (optional)
        </button>
      </div>
      <Confetti key="study-done" />
    </div>
  );
}

/** Small reminder on Home after the completion screen was closed */
export function StudyDoneBanner({ onDetails }: { onDetails: () => void }) {
  return (
    <div className="mx-3 mt-3 flex shrink-0 flex-wrap items-center gap-2 rounded-2xl border-[1.5px] border-[var(--pink)] bg-[var(--accent-soft)] px-3 py-2 text-sm sm:mx-5">
      <span className="mr-auto">
        ✅ <b>Study complete.</b> The researcher will email you about a short chat. Learning here is optional.
      </span>
      <button onClick={onDetails} className="text-xs font-semibold text-[var(--accent)] underline">
        Details
      </button>
    </div>
  );
}
