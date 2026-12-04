"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { STUDY_CONSENT_ITEMS, STUDY_INFO } from "@/data/studyConsent";

type Stage = "verify" | "consent" | "screening";

/**
 * Study onboarding before the app opens (study-mode accounts only): confirm the email with a 6-digit code, read the
 * participant information and give consent, answer two screening questions. Kept short and friendly on purpose.
 */
export default function StudyOnboarding({ stage, email, onDone }: { stage: Stage; email: string | null; onDone: () => void }) {
  const [step, setStep] = useState<Stage | "notEligible" | "declined">(stage);

  const leave = async () => {
    await signOut({ redirect: false });
    window.location.assign("/login"); // full reload: server-built callback URLs break behind Tailscale Funnel
  };

  return (
    <div className="flex min-h-dvh items-start justify-center p-4 sm:items-center">
      <div className="card pop w-full max-w-md space-y-4 p-6 sm:p-7">
        {/* eslint-disable-next-line @next/next/no-img-element -- static logo */}
        <img src="/img/logo.png" alt="Nihongo Quest" className="mx-auto h-20 w-auto" />
        {step === "verify" && <Verify email={email} onOk={() => setStep("consent")} />}
        {step === "consent" && <Consent onOk={() => setStep("screening")} onLeave={() => setStep("declined")} />}
        {step === "declined" && <Declined onBack={() => setStep("consent")} onKeep={onDone} onDeleted={leave} />}
        {step === "screening" && <ScreeningForm onDone={(eligible) => (eligible ? onDone() : setStep("notEligible"))} />}
        {step === "notEligible" && (
          <div className="space-y-3 text-sm">
            <p className="text-base font-bold">Thank you! 🌸</p>
            <p>This study is for beginners (up to about JLPT N4) living in Japan or Indonesia who read English comfortably, so you won&apos;t be part of it this time.</p>
            <p>You&apos;re very welcome to use Nihongo Quest freely.</p>
            <button type="button" onClick={onDone} className="btn-primary w-full">
              Continue to the app
            </button>
          </div>
        )}
        {step !== "notEligible" && step !== "declined" && (
          <p className="text-center text-xs text-[var(--muted)]">
            <button type="button" onClick={() => void leave()} className="underline">
              Sign out
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

async function post(url: string, body?: unknown): Promise<{ ok: boolean; data: Record<string, unknown> }> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: res.ok, data };
}

function Verify({ email, onOk }: { email: string | null; onOk: () => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await post("/api/study/verify", { code });
    setBusy(false);
    if (r.ok) onOk();
    else setError(String(r.data.error ?? "Something went wrong."));
  };
  const resend = async () => {
    setError(null);
    setNote(null);
    const r = await post("/api/study/resend");
    if (r.ok) setNote("A new code is on its way.");
    else setError(String(r.data.error ?? "Something went wrong."));
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="text-center">
        <p className="text-base font-bold">Check your email 📩</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          We sent a 6-digit code to <b className="text-[var(--fg)]">{email}</b>.
        </p>
      </div>
      <input
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="123456"
        aria-label="Confirmation code"
        className="field text-center text-2xl tracking-[0.4em]"
        required
      />
      {error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      {note && <p className="rounded-2xl bg-[var(--accent-soft)] px-3 py-2 text-sm">{note}</p>}
      <button type="submit" disabled={busy || code.length !== 6} className="btn-primary w-full">
        {busy ? "…" : "Confirm"}
      </button>
      <p className="text-center text-sm text-[var(--muted)]">
        No email? Check your spam folder, or{" "}
        <button type="button" onClick={() => void resend()} className="font-bold text-[var(--accent)] underline">
          send a new code
        </button>
        .
      </p>
    </form>
  );
}

function Consent({ onOk, onLeave }: { onOk: () => void; onLeave: () => void }) {
  const [agree, setAgree] = useState(STUDY_CONSENT_ITEMS.map(() => false));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const all = agree.every(Boolean);

  const submit = async () => {
    setBusy(true);
    setError(null);
    const r = await post("/api/study/consent", { agree });
    setBusy(false);
    if (r.ok) onOk();
    else setError(String(r.data.error ?? "Something went wrong."));
  };

  return (
    <div className="space-y-3">
      <p className="text-center text-base font-bold">Practise Japanese with Sakura</p>
      <div className="max-h-[45dvh] space-y-3 overflow-y-auto rounded-2xl border-[1.5px] border-[var(--outline)]/20 p-3 text-sm">
        {STUDY_INFO.map((s) => (
          <div key={s.title}>
            <p className="font-bold">{s.title}</p>
            {s.lines.length === 1 ? (
              <p>{s.lines[0]}</p>
            ) : (
              <ul className="list-disc space-y-0.5 pl-5">
                {s.lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
      <div className="space-y-2 text-sm">
        {STUDY_CONSENT_ITEMS.map((item, i) => (
          <label key={item} className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={agree[i]}
              onChange={(e) => setAgree((a) => a.map((v, j) => (j === i ? e.target.checked : v)))}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--pink)]"
            />
            <span>{item}</span>
          </label>
        ))}
      </div>
      {error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      <button type="button" onClick={() => void submit()} disabled={!all || busy} className="btn-primary w-full">
        {busy ? "…" : "I agree and want to take part"}
      </button>
      <button type="button" onClick={onLeave} className="btn w-full justify-center">
        No thanks
      </button>
    </div>
  );
}

const JP_OPTIONS = [
  ["none", "None at all"],
  ["little", "A little (some words and phrases)"],
  ["n5", "About JLPT N5"],
  ["n4", "About JLPT N4"],
  ["n3plus", "JLPT N3 or higher"],
] as const;
const EN_OPTIONS = [
  ["comfortable", "Comfortable"],
  ["ok", "OK, sometimes I need help"],
  ["difficult", "Difficult"],
] as const;

function ScreeningForm({ onDone }: { onDone: (eligible: boolean) => void }) {
  const [jp, setJp] = useState("");
  const [en, setEn] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    const r = await post("/api/study/screening", { japaneseLevel: jp, englishReading: en });
    setBusy(false);
    if (r.ok) onDone(Boolean(r.data.eligible));
    else setError(String(r.data.error ?? "Something went wrong."));
  };

  const group = (name: string, title: string, options: readonly (readonly [string, string])[], value: string, set: (v: string) => void) => (
    <fieldset className="space-y-1.5">
      <legend className="mb-1 text-sm font-bold">{title}</legend>
      {options.map(([v, label]) => (
        <label
          key={v}
          className={`flex cursor-pointer items-center gap-2 rounded-2xl border-[1.5px] px-3 py-2 text-sm ${value === v ? "border-[var(--pink)] bg-[var(--accent-soft)]" : "border-[var(--outline)]/20"}`}
        >
          <input type="radio" name={name} value={v} checked={value === v} onChange={() => set(v)} className="accent-[var(--pink)]" />
          {label}
        </label>
      ))}
    </fieldset>
  );

  return (
    <div className="space-y-4">
      <p className="text-center text-base font-bold">Two quick questions</p>
      {group("jp", "How much Japanese do you know?", JP_OPTIONS, jp, setJp)}
      {group("en", "How easy is it for you to read English?", EN_OPTIONS, en, setEn)}
      {error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      <button type="button" onClick={() => void submit()} disabled={!jp || !en || busy} className="btn-primary w-full">
        {busy ? "…" : "Continue"}
      </button>
    </div>
  );
}

/** "No thanks" on the consent page: nothing about the study is kept without consent. Keep a normal account or delete it. */
function Declined({ onBack, onKeep, onDeleted }: { onBack: () => void; onKeep: () => void; onDeleted: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const choose = async (action: "leave" | "delete") => {
    if (action === "delete" && !confirm("Delete your account and everything in it? This can't be undone.")) return;
    setBusy(true);
    setError(null);
    const r = await post("/api/study/decline", { action });
    setBusy(false);
    if (!r.ok) return setError(String(r.data.error ?? "Something went wrong."));
    if (action === "delete") onDeleted();
    else onKeep();
  };
  return (
    <div className="space-y-3 text-sm">
      <p className="text-base font-bold">No problem! 🌸</p>
      <p>You won&apos;t be part of the study, and we keep nothing about it. What would you like to do with your account?</p>
      {error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-red-600">{error}</p>}
      <button type="button" onClick={() => void choose("leave")} disabled={busy} className="btn-primary w-full">
        Use Nihongo Quest without the study
      </button>
      <button type="button" onClick={() => void choose("delete")} disabled={busy} className="btn w-full justify-center">
        Delete my account
      </button>
      <p className="text-center">
        <button type="button" onClick={onBack} className="text-xs text-[var(--muted)] underline">
          ← Back to the information
        </button>
      </p>
    </div>
  );
}
