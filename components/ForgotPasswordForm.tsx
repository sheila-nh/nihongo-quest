"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "next-auth/react";

/** "Forgot password?": email → 6-digit code by email → new password → signed in */
export default function ForgotPasswordForm() {
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const sendCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setBusy(true);
    setError(null);
    await fetch("/api/auth/forgot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => {});
    setBusy(false);
    setNote("If this email has an account, we sent a 6-digit code to it. Check your inbox (and the spam folder).");
    setStep("reset");
  };

  const reset = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await fetch("/api/auth/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, code, password }) });
    const d = (await r.json().catch(() => ({}))) as { error?: string };
    if (!r.ok) {
      setBusy(false);
      setError(d.error ?? "Something went wrong.");
      return;
    }
    const result = await signIn("credentials", { email, password, redirect: false });
    if (!result || result.error) {
      setBusy(false);
      setNote("Your password was changed. Please sign in.");
      return;
    }
    router.replace("/");
    router.refresh();
  };

  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <form onSubmit={step === "email" ? sendCode : reset} className="card pop w-full max-w-sm space-y-4 p-6 sm:p-7">
        <div className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- static logo */}
          <img src="/img/logo.png" alt="Nihongo Quest" className="mx-auto h-24 w-auto" />
          <p className="mt-1 text-base font-bold">Forgot your password?</p>
          <p className="text-sm text-[var(--muted)]">{step === "email" ? "We'll email you a code to set a new one." : "Enter the code and choose a new password."}</p>
        </div>
        <label className="block text-sm font-semibold">
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required readOnly={step === "reset"} className="field" autoComplete="email" />
        </label>
        {step === "reset" && (
          <>
            {note && <p className="rounded-2xl bg-[var(--accent-soft)] px-3 py-2 text-sm">{note}</p>}
            <label className="block text-sm font-semibold">
              Code from the email
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="123456"
                className="field text-center text-xl tracking-[0.35em]"
                required
              />
            </label>
            <label className="block text-sm font-semibold">
              New password
              <span className="relative block">
                <input
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  className="field !pr-12"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setShow((v) => !v);
                  }}
                  aria-label={show ? "Hide password" : "Show password"}
                  aria-pressed={show}
                  className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-[var(--muted)] hover:bg-[var(--line)]/40 hover:text-[var(--fg)]"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                    {show && <path d="M4 4l16 16" />}
                  </svg>
                </button>
              </span>
              <span className="mt-1 block text-xs font-normal text-[var(--muted)]">At least 8 characters.</span>
            </label>
          </>
        )}
        {error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy || (step === "reset" && code.length !== 6)} className="btn-primary w-full">
          {busy ? "…" : step === "email" ? "Send me a code" : "Set new password"}
        </button>
        {step === "reset" && (
          <p className="text-center text-sm text-[var(--muted)]">
            No email?{" "}
            <button type="button" onClick={() => void sendCode()} disabled={busy} className="font-bold text-[var(--accent)] underline">
              Send a new code
            </button>{" "}
            (once a minute)
          </p>
        )}
        <p className="text-center text-sm text-[var(--muted)]">
          <Link href="/login" className="font-bold text-[var(--accent)] underline">
            ← Back to sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
