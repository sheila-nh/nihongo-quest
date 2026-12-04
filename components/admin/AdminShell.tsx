"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Me = { name: string; role?: "ADMIN" | "LEARNER" };

/** Admin frame: header with a way back to the app; only renders its children for admins (the API enforces this too) */
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Me | null | "error">(null);
  useEffect(() => {
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setMe(d.user))
      .catch(() => setMe("error"));
  }, []);

  return (
    <div className="flex min-h-dvh flex-col text-[var(--fg)]">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-[var(--line)] bg-white/95 px-3 py-2 shadow-[0_2px_10px_rgb(91_67_57/0.06)] sm:px-5">
        <Link href="/admin" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- static logo */}
          <img src="/img/logo.png" alt="Nihongo Quest" className="h-10 w-auto sm:h-12" />
          <span className="rounded-full bg-[var(--sky)] px-2.5 py-0.5 text-xs font-extrabold tracking-wide">ADMIN</span>
        </Link>
        <Suspense fallback={<AdminNav active={null} />}>
          <ActiveNav />
        </Suspense>
        <div className="ml-auto flex items-center gap-2 text-sm">
          {me && me !== "error" && <span className="hidden text-[var(--muted)] sm:inline">{me.name}</span>}
          <Link href="/" className="btn">← Back to app</Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-4 sm:px-5 sm:py-6">
        {/* The page renders while the role is checked (it shows its own loading state; the API refuses non-admins) */}
        {me !== null && (me === "error" || me.role !== "ADMIN") ? (
          <div className="card mx-auto max-w-md p-6 text-center">
            <p className="text-4xl">🔒</p>
            <h1 className="mt-2 text-xl font-extrabold">Admins only</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">This account doesn&apos;t have admin access.</p>
            <Link href="/" className="btn-primary mt-4">Back to Nihongo Quest</Link>
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
}

const SECTIONS = [
  { href: "/admin", icon: "👥", label: "Users", match: (p: string) => p === "/admin" || p.startsWith("/admin/users") },
  { href: "/admin/content", icon: "📚", label: "Content", match: (p: string) => p.startsWith("/admin/content") },
  { href: "/admin/study", icon: "🔬", label: "Study", match: (p: string) => p.startsWith("/admin/study") },
];

/** usePathname() suspends on dynamic routes during prerendering, so it lives in its own Suspense boundary */
function ActiveNav() {
  return <AdminNav active={usePathname()} />;
}

function AdminNav({ active }: { active: string | null }) {
  return (
    <nav className="flex items-center gap-1 text-sm font-bold sm:ml-2">
      {SECTIONS.map((s) => (
        <Link key={s.href} href={s.href} className={`rounded-full px-3 py-1.5 transition ${active && s.match(active) ? "bg-[var(--sky-soft)]" : "text-[var(--muted)] hover:text-[var(--fg)]"}`}>
          {s.icon}
          <span className="hidden sm:inline"> {s.label}</span>
        </Link>
      ))}
    </nav>
  );
}
