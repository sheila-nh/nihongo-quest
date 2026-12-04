"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import StudyOnboarding from "./StudyOnboarding";

// The app relies on localStorage, WebGL and Web Audio, so render it in the browser only
const AppShell = dynamic(() => import("./AppShell"), {
  ssr: false,
  loading: () => <Loading />,
});

const Loading = () => <div className="flex h-dvh items-center justify-center text-[var(--muted)]">読み込み中…</div>;

type StudyMe = { stage: "none" | "verify" | "consent" | "screening" | "ready" | "ineligible"; email: string | null };

/**
 * Study-mode accounts first go through onboarding (email code, consent, screening, lib/study.ts); everyone else, and
 * participants who finished it, get the app. If the check fails, the app opens as usual.
 */
export default function ClientApp() {
  const [study, setStudy] = useState<StudyMe | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    fetch("/api/study/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: StudyMe | null) => setStudy(d))
      .catch(() => {})
      .finally(() => setChecked(true));
  }, []);

  if (!checked) return <Loading />;
  if (study && (study.stage === "verify" || study.stage === "consent" || study.stage === "screening")) {
    return <StudyOnboarding stage={study.stage} email={study.email} onDone={() => setStudy({ ...study, stage: "ready" })} />;
  }
  return <AppShell />;
}
