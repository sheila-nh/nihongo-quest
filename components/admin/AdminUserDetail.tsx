"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import UserAvatar from "../UserAvatar";
import type { AdminMessage, AdminUserDetailDTO } from "@/lib/adminTypes";
import { LEARNED_AT } from "@/lib/phraseTypes";
import { Bar, RoleBadge, Stat, StatusBadge, ago, api, fmtDate, fmtDateTime, pct } from "./ui";

/** Admin: one user — account actions, achievements, per-pattern progress and conversation transcripts */
export default function AdminUserDetail() {
  const { id } = useParams<{ id: string }>();
  const [d, setD] = useState<AdminUserDetailDTO | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api<AdminUserDetailDTO>(`/api/admin/users/${id}`, "GET")
      .then(setD)
      .catch((e) => setError(e.message));
  }, [id]);
  useEffect(load, [load]);

  if (error)
    return (
      <div className="space-y-3">
        <Link href="/admin" className="btn">← All users</Link>
        <div className="card p-4 text-red-600">{error}</div>
      </div>
    );
  if (!d) return <p className="text-[var(--muted)]">Loading…</p>;
  const u = d.user;
  const s = d.profile.stats;
  const isMe = u.id === d.meId;
  const acc = pct(s.drillCorrect, s.drillAttempts);

  return (
    <div className="space-y-4">
      <Link href="/admin" className="btn">← All users</Link>

      {/* Header */}
      <div className="card flex flex-wrap items-center gap-4 !rounded-2xl p-4">
        <UserAvatar avatar={u.avatar} name={u.name} className="h-16 w-16 text-2xl ring-4 ring-[var(--pink)]" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-extrabold">
            {u.name} {isMe && <span className="text-sm font-semibold text-[var(--muted)]">(you)</span>}
          </h1>
          <p className="truncate text-sm text-[var(--muted)]">{u.email}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
            <RoleBadge role={u.role} />
            <StatusBadge disabled={u.disabled} />
            {u.cohort && <span className="rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-800">🏷️ {u.cohort}</span>}
            <span className="text-[var(--muted)]">· joined {fmtDate(u.createdAt)} · last active {ago(u.lastActiveDay)}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat icon="⭐" label="Patterns learned" value={`${s.patternsLearned}/${s.patternsTotal}`} />
            <Stat icon="🎯" label="Drill accuracy" value={acc === null ? "—" : `${acc}%`} hint={`${s.drillCorrect} correct of ${s.drillAttempts} answers`} />
            <Stat icon="💬" label="Messages" value={s.messagesSent} hint={`${s.conversations} conversations, ${s.topicsTried} topics`} />
            <Stat icon="🔥" label="Streak" value={`${s.currentStreak} d`} hint={`Longest ${s.longestStreak} days · ${s.activeDays} active days`} />
          </div>

          <Activity calendar={d.profile.calendar} />

          {/* Levels + badges */}
          <section className="card !rounded-2xl p-4">
            <h2 className="mb-3 font-extrabold">Progress per level</h2>
            <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {s.levels.map((l) => (
                <div key={l.level} className="text-sm">
                  <div className="flex justify-between">
                    <span>
                      <b>Level {l.level}</b> · {l.name}
                    </span>
                    <span className="tabular-nums text-[var(--muted)]">
                      {l.learned}/{l.total}
                    </span>
                  </div>
                  <Bar value={l.learned} total={l.total} className="mt-1" />
                </div>
              ))}
            </div>
            <h2 className="mb-2 mt-5 font-extrabold">
              Badges <span className="text-sm font-semibold text-[var(--muted)]">{d.profile.badges.filter((b) => b.unlocked).length}/12</span>
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {d.profile.badges.map((b) => (
                <span
                  key={b.id}
                  title={`${b.title}: ${b.desc} (${b.current}/${b.target})`}
                  className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${b.unlocked ? "border-[var(--pink)] bg-[var(--accent-soft)]" : "border-[var(--line)] text-[var(--muted)] opacity-60 grayscale"}`}
                >
                  {b.icon} {b.title}
                </span>
              ))}
            </div>
          </section>

          <Patterns patterns={d.patterns} />
          <Conversations conversations={d.conversations} />
        </div>

        <Actions d={d} isMe={isMe} reload={load} />
      </div>
    </div>
  );
}

function Activity({ calendar }: { calendar: AdminUserDetailDTO["profile"]["calendar"] }) {
  const max = Math.max(1, ...calendar.map((c) => c.drills + c.messages));
  return (
    <section className="card !rounded-2xl p-4">
      <h2 className="mb-3 font-extrabold">
        Activity <span className="text-sm font-semibold text-[var(--muted)]">last 5 weeks</span>
      </h2>
      <div className="grid max-w-[16rem] grid-cols-7 gap-1">
        {calendar.map((c) => {
          const n = c.drills + c.messages;
          return (
            <div
              key={c.day}
              title={`${fmtDate(c.day)}: ${c.drills} drills, ${c.messages} messages`}
              className="aspect-square rounded-md border border-[var(--line)]"
              style={{ background: n ? `rgb(233 120 154 / ${0.2 + (0.8 * n) / max})` : undefined }}
            />
          );
        })}
      </div>
    </section>
  );
}

function Patterns({ patterns }: { patterns: AdminUserDetailDTO["patterns"] }) {
  const [all, setAll] = useState(false);
  const practised = patterns.filter((p) => p.attempts > 0);
  const shown = all ? patterns : practised;
  return (
    <section className="card !rounded-2xl p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h2 className="font-extrabold">
          Pattern progress <span className="text-sm font-semibold text-[var(--muted)]">{practised.length} practised</span>
        </h2>
        <label className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
          <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Show all {patterns.length}
        </label>
      </div>
      {shown.length === 0 ? (
        <p className="py-4 text-center text-sm text-[var(--muted)]">No drills answered yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-[var(--muted)]">
              <tr>
                <th className="py-1.5 pr-2">Pattern</th>
                <th className="px-2 py-1.5">Lv</th>
                <th className="px-2 py-1.5 text-right">Answers</th>
                <th className="px-2 py-1.5 text-right">Correct</th>
                <th className="px-2 py-1.5 text-right">Accuracy</th>
                <th className="py-1.5 pl-2">Last practised</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => {
                const a = pct(p.correct, p.attempts);
                return (
                  <tr key={p.slug} className="border-t border-[var(--line)]">
                    <td className="py-1.5 pr-2">
                      <span className="jp font-bold">{p.title}</span> <span className="text-xs text-[var(--muted)]">{p.alias}</span>
                      {p.correct >= LEARNED_AT && <span title="Learned"> ⭐</span>}
                    </td>
                    <td className="px-2 py-1.5 tabular-nums">{p.level}</td>
                    <td className="px-2 py-1.5 text-right tabular-nums">{p.attempts}</td>
                    <td className="px-2 py-1.5 text-right tabular-nums">{p.correct}</td>
                    <td className="px-2 py-1.5 text-right tabular-nums">{a === null ? "—" : `${a}%`}</td>
                    <td className="whitespace-nowrap py-1.5 pl-2 text-xs">{fmtDate(p.lastPracticed)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Conversations({ conversations }: { conversations: AdminUserDetailDTO["conversations"] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Record<string, AdminMessage[] | "loading" | "error">>({});
  const toggle = (id: string) => {
    setOpen((o) => (o === id ? null : id));
    if (!msgs[id]) {
      setMsgs((m) => ({ ...m, [id]: "loading" }));
      api<{ messages: AdminMessage[] }>(`/api/admin/conversations/${id}`, "GET")
        .then((r) => setMsgs((m) => ({ ...m, [id]: r.messages })))
        .catch(() => setMsgs((m) => ({ ...m, [id]: "error" })));
    }
  };
  return (
    <section className="card !rounded-2xl p-4">
      <h2 className="mb-2 font-extrabold">
        Conversations <span className="text-sm font-semibold text-[var(--muted)]">{conversations.length}</span>
      </h2>
      {conversations.length === 0 && <p className="py-4 text-center text-sm text-[var(--muted)]">No conversations yet.</p>}
      <div className="space-y-1.5">
        {conversations.map((c) => {
          const m = msgs[c.id];
          return (
            <div key={c.id} className="rounded-xl border border-[var(--line)]">
              <button onClick={() => toggle(c.id)} className="flex w-full flex-wrap items-center gap-x-3 gap-y-0.5 px-3 py-2 text-left text-sm hover:bg-[var(--accent-soft)]/40">
                <span className="font-bold">{c.topic}</span>
                <span className="rounded-full bg-[var(--sky-soft)] px-2 text-[11px] font-bold">{c.level}</span>
                <span className="text-xs text-[var(--muted)]">
                  {c.userMessages} learner message{c.userMessages === 1 ? "" : "s"} · {fmtDateTime(c.updatedAt)}
                </span>
                <span className="ml-auto text-[var(--muted)]">{open === c.id ? "▲" : "▼"}</span>
              </button>
              {open === c.id && (
                <div className="space-y-2 border-t border-[var(--line)] p-3">
                  {m === "loading" && <p className="text-sm text-[var(--muted)]">Loading…</p>}
                  {m === "error" && <p className="text-sm text-red-600">Couldn&apos;t load this conversation.</p>}
                  {Array.isArray(m) &&
                    m.map((msg) => (
                      <div key={msg.id} className={`flex ${msg.role === "USER" ? "justify-end" : ""}`}>
                        <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${msg.role === "USER" ? "bg-[var(--bubble-user)]" : "bg-[var(--bubble-tutor)]"}`}>
                          <div className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                            {msg.role === "USER" ? "Learner" : "Sakura"} · {fmtDateTime(msg.createdAt)}
                          </div>
                          <div className="jp">{msg.text}</div>
                          {msg.english && <div className="mt-0.5 text-xs text-[var(--muted)]">{msg.english}</div>}
                          {msg.correction && (
                            <div className="mt-1 rounded-lg bg-amber-50 px-2 py-1 text-xs">
                              ✏️ <span className="line-through opacity-60">{msg.correction.original}</span> → <b className="jp">{msg.correction.corrected}</b>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Right column: account actions */
function Actions({ d, isMe, reload }: { d: AdminUserDetailDTO; isMe: boolean; reload: () => void }) {
  const u = d.user;
  const router = useRouter();
  const [name, setName] = useState(u.name);
  const [cohort, setCohort] = useState(u.cohort ?? "");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [newPassword, setNewPassword] = useState<string | null>(null);
  const [customPw, setCustomPw] = useState("");
  const [confirmDelete, setConfirmDelete] = useState("");

  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      setMsg(`✅ ${ok}`);
      reload();
    } catch (e) {
      setMsg(`⚠️ ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };
  const patch = (body: object, ok: string) => run(() => api(`/api/admin/users/${u.id}`, "PATCH", body).then(() => undefined), ok);

  return (
    <aside className="space-y-4">
      <section className="card space-y-4 !rounded-2xl p-4 text-sm lg:sticky lg:top-20">
        <h2 className="font-extrabold">Account</h2>

        <label className="block">
          <span className="text-xs font-bold text-[var(--muted)]">Display name</span>
          <div className="mt-1 flex gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="min-w-0 flex-1 rounded-full border-[1.5px] border-[var(--outline)]/40 px-3 py-1.5" />
            <button disabled={busy || !name.trim() || name.trim() === u.name} onClick={() => void patch({ name }, "Name saved.")} className="btn">
              Save
            </button>
          </div>
        </label>

        <label className="block">
          <span className="text-xs font-bold text-[var(--muted)]">Research cohort</span>
          <div className="mt-1 flex gap-2">
            <input value={cohort} onChange={(e) => setCohort(e.target.value)} maxLength={40} placeholder="none" className="min-w-0 flex-1 rounded-full border-[1.5px] border-[var(--outline)]/40 px-3 py-1.5" />
            <button disabled={busy || cohort.trim() === (u.cohort ?? "")} onClick={() => void patch({ cohort: cohort.trim() || null }, "Cohort saved.")} className="btn">
              Save
            </button>
          </div>
        </label>

        <div>
          <span className="text-xs font-bold text-[var(--muted)]">Role</span>
          <div className="mt-1 flex items-center gap-2">
            <div className="seg">
              {(["LEARNER", "ADMIN"] as const).map((r) => (
                <button key={r} aria-pressed={u.role === r} disabled={busy || isMe || u.role === r} onClick={() => void patch({ role: r }, r === "ADMIN" ? "Now an admin." : "Now a learner.")}>
                  {r === "ADMIN" ? "Admin" : "Learner"}
                </button>
              ))}
            </div>
            {isMe && <span className="text-xs text-[var(--muted)]">can&apos;t change your own</span>}
          </div>
        </div>

        <div>
          <span className="text-xs font-bold text-[var(--muted)]">Status</span>
          <div className="mt-1 flex items-center gap-2">
            <button
              disabled={busy || isMe}
              onClick={() => void patch({ disabled: !u.disabled }, u.disabled ? "Account reactivated." : "Account deactivated: they can't sign in.")}
              className={`btn ${u.disabled ? "" : "btn-pink"}`}
            >
              {u.disabled ? "▶ Reactivate" : "⏸ Deactivate"}
            </button>
            <span className="text-xs text-[var(--muted)]">{u.disabled ? "Can't sign in; data is kept." : "Blocks sign-in, keeps all data."}</span>
          </div>
        </div>

        <div>
          <span className="text-xs font-bold text-[var(--muted)]">Password</span>
          <div className="mt-1 flex gap-2">
            <input value={customPw} onChange={(e) => setCustomPw(e.target.value)} placeholder="new password (or leave empty)" className="min-w-0 flex-1 rounded-full border-[1.5px] border-[var(--outline)]/40 px-3 py-1.5" />
            <button
              disabled={busy || (customPw.length > 0 && customPw.length < 8)}
              onClick={() =>
                void run(async () => {
                  const r = await api<{ password: string }>(`/api/admin/users/${u.id}/password`, "POST", { password: customPw });
                  setNewPassword(r.password);
                  setCustomPw("");
                }, "Password reset.")
              }
              className="btn whitespace-nowrap"
            >
              Reset
            </button>
          </div>
          <p className="mt-1 text-xs text-[var(--muted)]">Empty = generate a temporary password. Minimum 8 characters.</p>
          {newPassword && (
            <div className="pop mt-2 rounded-xl bg-[var(--sky-soft)] p-2.5 text-xs">
              New password (shown once): <code className="select-all rounded bg-white px-1.5 py-0.5 text-sm font-bold">{newPassword}</code>
              <button onClick={() => void navigator.clipboard?.writeText(newPassword)} className="ml-2 font-bold text-[var(--blue)]">
                Copy
              </button>
            </div>
          )}
        </div>

        {msg && <p className="text-xs font-semibold">{msg}</p>}

        {!isMe && (
          <details className="rounded-xl border border-red-200 bg-red-50/60 p-3">
            <summary className="cursor-pointer text-xs font-bold text-red-700">Danger zone: delete account</summary>
            <p className="mt-2 text-xs text-red-700">
              Deletes the account and <b>all</b> its data (progress, words, conversations, activity). This can&apos;t be undone. Deactivating keeps the data for research.
            </p>
            <input
              value={confirmDelete}
              onChange={(e) => setConfirmDelete(e.target.value)}
              placeholder={`type ${u.email} to confirm`}
              className="mt-2 w-full rounded-full border-[1.5px] border-red-300 bg-white px-3 py-1.5 text-xs"
            />
            <button
              disabled={busy || confirmDelete.trim().toLowerCase() !== u.email}
              onClick={() =>
                void run(async () => {
                  await api(`/api/admin/users/${u.id}`, "DELETE", { confirm: confirmDelete });
                  router.push("/admin");
                }, "Deleted.")
              }
              className="mt-2 w-full rounded-full bg-red-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40"
            >
              Delete permanently
            </button>
          </details>
        )}
      </section>
    </aside>
  );
}
