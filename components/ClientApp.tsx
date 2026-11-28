"use client";

import dynamic from "next/dynamic";

// The app relies on localStorage, WebGL and Web Audio, so render it in the browser only
const AppShell = dynamic(() => import("./AppShell"), {
  ssr: false,
  loading: () => <div className="flex h-dvh items-center justify-center text-[var(--muted)]">読み込み中…</div>,
});

export default function ClientApp() {
  return <AppShell />;
}
