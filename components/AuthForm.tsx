"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";

export default function AuthForm({ mode, studyLink = false }: { mode: "login" | "register"; studyLink?: boolean }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Study sign-up link (/join, only while STUDY_MODE=on): also asks for the city of residence and its country.
  // The normal /register page always creates a normal account.
  const [study, setStudy] = useState<{ countries: string[] } | null>(null);
  const [studyClosed, setStudyClosed] = useState(false);
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  useEffect(() => {
    if (mode !== "register" || !studyLink) return;
    fetch("/api/study/status")
      .then((r) => r.json())
      .then((d: { studyMode: boolean; countries: string[] }) => {
        setStudy(d.studyMode ? { countries: d.countries } : null);
        setStudyClosed(!d.studyMode);
      })
      .catch(() => {});
  }, [mode, studyLink]);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  /** Demo account for judges and visitors (all badges and wardrobe items unlocked) */
  const DEMO = { email: "demo@nihongo.quest", password: "sakura1234" };
  const tryDemo = async () => {
    setEmail(DEMO.email);
    setPassword(DEMO.password);
    setBusy(true);
    setError(null);
    const result = await signIn("credentials", { ...DEMO, redirect: false });
    if (!result || result.error) {
      setError("The demo account isn't available right now.");
      setBusy(false);
      return;
    }
    router.replace("/");
    router.refresh();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "register") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, ...(study ? { study: true, city, country } : {}) }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Registration failed");
      }
      const result = await signIn("credentials", { email, password, redirect: false });
      if (!result || result.error) throw new Error("Wrong email or password.");
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <form onSubmit={submit} className="card pop w-full max-w-sm space-y-4 p-6 sm:p-7">
        <div className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- static logo */}
          <img src="/img/logo.png" alt="Nihongo Quest" className="mx-auto h-28 w-auto" />
          <p className="jp mt-1 text-sm text-[var(--muted)]">
            {mode === "login" ? "おかえりなさい！ Welcome back." : studyLink ? "はじめまして！ Join the Nihongo Quest study." : "はじめまして！ Create your account."}
          </p>
          {studyClosed && <p className="mt-2 rounded-2xl bg-[var(--accent-soft)] px-3 py-2 text-sm">The study isn&apos;t open right now. You can still create a normal account.</p>}
        </div>
        {mode === "register" && (
          <label className="block text-sm font-semibold">
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} className="field" autoComplete="name" />
          </label>
        )}
        {mode === "register" && study && (
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <label className="block text-sm font-semibold">
              City you live in
              <input value={city} onChange={(e) => setCity(e.target.value)} required maxLength={80} className="field" autoComplete="address-level2" placeholder="e.g. Fukuoka" />
            </label>
            <label className="block text-sm font-semibold">
              Country you live in
              <select value={country} onChange={(e) => setCountry(e.target.value)} required className="field">
                <option value="" disabled>
                  Choose…
                </option>
                {study.countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        {mode === "register" && study && <p className="-mt-2 text-xs text-[var(--muted)]">Where you live now, not your nationality.</p>}
        <label className="block text-sm font-semibold">
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="field" autoComplete="email" />
        </label>
        <label className="block text-sm font-semibold">
          Password
          <span className="relative block">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === "register" ? 8 : undefined}
              className="field !pr-12"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
            {/* Show / hide, so a typo is easy to spot (also when choosing a new password) */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setShowPassword((v) => !v);
              }}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              title={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-[var(--muted)] hover:bg-[var(--line)]/40 hover:text-[var(--fg)]"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
                {showPassword && <path d="M4 4l16 16" />}
              </svg>
            </button>
          </span>
        </label>
        {mode === "login" && (
          <p className="-mt-2 text-right text-xs">
            <Link href="/forgot" className="font-semibold text-[var(--accent)] underline">
              Forgot password?
            </Link>
          </p>
        )}
        {error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? "…" : mode === "login" ? "Sign in" : "Create account"}
        </button>
        {mode === "login" && (
          <div className="rounded-2xl border-[1.5px] border-dashed border-[var(--pink)] bg-[var(--accent-soft)] px-4 py-3 text-sm">
            <p className="font-bold">🌸 Just looking? Try the demo account</p>
            <p className="mt-0.5 text-xs text-[var(--muted)]">
              Email <b className="select-all text-[var(--fg)]">{DEMO.email}</b> · Password <b className="select-all text-[var(--fg)]">{DEMO.password}</b>
            </p>
            <button type="button" onClick={() => void tryDemo()} disabled={busy} className="btn btn-pink mt-2 w-full justify-center">
              ▶ Try the demo account
            </button>
          </div>
        )}
        <p className="text-center text-sm text-[var(--muted)]">
          {mode === "login" ? (
            <>
              New here? <Link href="/register" className="font-bold text-[var(--accent)] underline">Create an account</Link>
            </>
          ) : (
            <>
              Already have an account? <Link href="/login" className="font-bold text-[var(--accent)] underline">Sign in</Link>
            </>
          )}
        </p>
      </form>
    </div>
  );
}
