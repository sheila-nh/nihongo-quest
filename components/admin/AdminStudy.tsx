"use client";

import { useCallback, useEffect, useState } from "react";
import type { StudyParticipantRow } from "@/lib/studyAdmin";
import { Stat, api, fmtDate } from "./ui";

const EXPORTS: [string, string][] = [
  ["participants", "Participants (screening, background)"],
  ["sessions", "Sessions (day, set, condition, time, device)"],
  ["tests", "Test answers (+ recording links, rater columns)"],
  ["apir", "API-R (items + factor means + attention check)"],
  ["check", "Manipulation check (what they saw vs condition)"],
  ["survey", "Gamification survey"],
  ["turns", "Conversation turns (hints, response time, spoken)"],
  ["events", "Drill answers and taps on Sakura"],
];

/** Admin: research study participants, manual reminders and CSV exports (docx chapter 20) */
export default function AdminStudy() {
  const [data, setData] = useState<{ studyMode: boolean; participants: StudyParticipantRow[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    api<{ studyMode: boolean; participants: StudyParticipantRow[] }>("/api/admin/study", "GET")
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const remind = async (p: StudyParticipantRow) => {
    if (!confirm(`Send a reminder email to ${p.name} (${p.code})?`)) return;
    setBusy(p.userId);
    setNotice(null);
    try {
      await api("/api/admin/study/remind", "POST", { userId: p.userId });
      setNotice(`Reminder sent to ${p.code}.`);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  if (error) return <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>;
  if (!data) return <p className="text-sm text-[var(--muted)]">Loading…</p>;
  const ps = data.participants;
  const eligible = ps.filter((p) => p.eligible);
  const finished = eligible.filter((p) => p.progress === "Finished").length;
  const stuck = eligible.filter((p) => p.stuck).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-xl font-extrabold">🔬 Study</h1>
        <span className={`chip ${data.studyMode ? "!bg-green-100" : ""}`}>STUDY_MODE {data.studyMode ? "on" : "off"}</span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat icon="📝" label="Registered" value={ps.length} />
        <Stat icon="✅" label="Eligible" value={`${eligible.length} (JP ${eligible.filter((p) => p.site === "JP").length} · ID ${eligible.filter((p) => p.site === "ID").length})`} />
        <Stat icon="🏁" label="Finished" value={finished} />
        <Stat icon="⏰" label="Stuck" value={stuck} hint="Next day open since before today and nothing done today" />
      </div>
      {notice && <p className="rounded-2xl bg-[var(--accent-soft)] px-3 py-2 text-sm">{notice}</p>}

      <section className="card overflow-x-auto p-3">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="text-left text-xs text-[var(--muted)]">
              <th className="p-2">Code</th>
              <th className="p-2">Name / email</th>
              <th className="p-2">City</th>
              <th className="p-2">Group</th>
              <th className="p-2">Progress</th>
              <th className="p-2">Last active</th>
              <th className="p-2">Reminded</th>
              <th className="p-2" />
            </tr>
          </thead>
          <tbody>
            {ps.map((p) => (
              <tr key={p.userId} className={`border-t border-[var(--line)] ${p.stuck ? "bg-amber-50" : ""}`}>
                <td className="p-2 font-bold">{p.code}</td>
                <td className="p-2">
                  {p.name}
                  <span className="block text-xs text-[var(--muted)]">{p.email}</span>
                </td>
                <td className="p-2">
                  {p.city}, {p.country}
                </td>
                <td className="p-2">{p.group ?? "—"}</td>
                <td className="p-2">
                  {p.eligible === false ? <span className="text-[var(--muted)]">Not eligible</span> : p.stage !== "ready" ? <span className="text-[var(--muted)]">Onboarding: {p.stage}</span> : p.progress}
                  {p.stuck && <span className="ml-1 rounded-full bg-amber-200 px-2 py-0.5 text-xs font-bold">stuck</span>}
                </td>
                <td className="p-2">{p.lastActivity ?? "—"}</td>
                <td className="p-2">{p.remindedAt ? fmtDate(p.remindedAt) : "—"}</td>
                <td className="p-2 text-right">
                  {p.eligible && p.progress !== "Finished" && (
                    <button onClick={() => void remind(p)} disabled={busy === p.userId} className={p.stuck ? "btn btn-pink" : "btn"}>
                      ✉️ Send reminder
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {ps.length === 0 && (
              <tr>
                <td colSpan={8} className="p-4 text-center text-[var(--muted)]">
                  No participants yet. Accounts created while STUDY_MODE is on appear here.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      <section className="card space-y-2 p-4">
        <h2 className="font-bold">Export for analysis (CSV)</h2>
        <p className="text-xs text-[var(--muted)]">Participant codes only, no names or emails. Recordings open from the links in the test answers file (admin login needed).</p>
        <div className="flex flex-wrap gap-2">
          {EXPORTS.map(([name, label]) => (
            <a key={name} href={`/api/admin/study/export?name=${name}`} className="btn text-sm">
              ⬇️ {label}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
