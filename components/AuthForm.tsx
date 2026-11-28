"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "next-auth/react";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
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
          body: JSON.stringify({ name, email, password }),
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
            {mode === "login" ? "おかえりなさい！ Welcome back." : "はじめまして！ Create your account."}
          </p>
        </div>
        {mode === "register" && (
          <label className="block text-sm font-semibold">
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} className="field" autoComplete="name" />
          </label>
        )}
        <label className="block text-sm font-semibold">
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="field" autoComplete="email" />
        </label>
        <label className="block text-sm font-semibold">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={mode === "register" ? 8 : undefined}
            className="field"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
        </label>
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
