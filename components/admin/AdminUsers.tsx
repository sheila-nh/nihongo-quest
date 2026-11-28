"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import UserAvatar from "../UserAvatar";
import type { AdminUserRow, AdminUsersDTO } from "@/lib/adminTypes";
import { Bar, RoleBadge, Stat, StatusBadge, ago, api, fmtDate, pct } from "./ui";

type Sort = "newest" | "active" | "name" | "patterns" | "accuracy";
const NO_COHORT = "__none__";

/** Admin: all users with search, filters, sorting and bulk cohort assignment */
export default function AdminUsers() {
  const [data, setData] = useState<AdminUsersDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [role, setRole] = useState<"" | "ADMIN" | "LEARNER">("");
  const [status, setStatus] = useState<"" | "active" | "disabled">("");
  const [cohort, setCohort] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkCohort, setBulkCohort] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(() => {
    api<AdminUsersDTO>("/api/admin/users", "GET")
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  const rows = useMemo(() => {
    if (!data) return [];
    const needle = q.trim().toLowerCase();
    const acc = (r: AdminUserRow) => pct(r.drillCorrect, r.drillAttempts) ?? -1;
    return data.users
      .filter((r) => !needle || r.name.toLowerCase().includes(needle) || r.email.includes(needle) || (r.cohort ?? "").toLowerCase().includes(needle))
      .filter((r) => !role || r.role === role)
      .filter((r) => !status || (status === "disabled") === r.disabled)
      .filter((r) => !cohort || (cohort === NO_COHORT ? !r.cohort : r.cohort === cohort))
      .sort((a, b) => {
        switch (sort) {
          case "active":
            return (b.lastActiveDay ?? "").localeCompare(a.lastActiveDay ?? "");
          case "name":
            return a.name.localeCompare(b.name);
          case "patterns":
            return b.patternsLearned - a.patternsLearned;
          case "accuracy":
            return acc(b) - acc(a);
          default:
            return b.createdAt.localeCompare(a.createdAt);
        }
      });
  }, [data, q, role, status, cohort, sort]);

  const allShownSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const toggleAll = () => setSelected(allShownSelected ? new Set() : new Set(rows.map((r) => r.id)));
  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const applyCohort = async (value: string | null) => {
    setBusy(true);
    setNotice(null);
    try {
      for (const id of selected) await api(`/api/admin/users/${id}`, "PATCH", { cohort: value });
      setNotice(value ? `Cohort “${value}” set for ${selected.size} user${selected.size > 1 ? "s" : ""}.` : `Cohort cleared for ${selected.size} user${selected.size > 1 ? "s" : ""}.`);
      setSelected(new Set());
      setBulkCohort("");
      load();
    } catch (e) {
      setNotice(`⚠️ ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  if (error) return <div className="card p-4 text-red-600">{error}</div>;
  if (!data) return <p className="text-[var(--muted)]">Loading users…</p>;
  const s = data.summary;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold">👥 User management</h1>
        <p className="text-sm text-[var(--muted)]">Learners and admins, their progress, and research cohorts.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Stat icon="👥" label="Users" value={s.total} />
        <Stat icon="🔥" label="Active · 7 days" value={s.active7d} hint="Practised at least once in the last 7 days" />
        <Stat icon="🎓" label="Learners" value={s.learners} />
        <Stat icon="🛠️" label="Admins" value={s.admins} />
        <Stat icon="⏸️" label="Deactivated" value={s.disabled} />
      </div>

      {/* Filters */}
      <div className="card flex flex-wrap items-center gap-2 !rounded-2xl p-3 text-sm">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 Search name, email or cohort" className="min-w-0 flex-1 basis-56 rounded-full border-[1.5px] border-[var(--outline)]/40 px-4 py-2 outline-none focus:border-[var(--outline)]" />
        <select value={role} onChange={(e) => setRole(e.target.value as typeof role)} className="rounded-full border-[1.5px] border-[var(--outline)]/40 bg-white px-3 py-2">
          <option value="">All roles</option>
          <option value="LEARNER">Learners</option>
          <option value="ADMIN">Admins</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="rounded-full border-[1.5px] border-[var(--outline)]/40 bg-white px-3 py-2">
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="disabled">Deactivated</option>
        </select>
        <select value={cohort} onChange={(e) => setCohort(e.target.value)} className="rounded-full border-[1.5px] border-[var(--outline)]/40 bg-white px-3 py-2">
          <option value="">All cohorts</option>
          <option value={NO_COHORT}>No cohort</option>
          {data.cohorts.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-full border-[1.5px] border-[var(--outline)]/40 bg-white px-3 py-2">
          <option value="newest">Newest first</option>
          <option value="active">Last active</option>
          <option value="name">Name A–Z</option>
          <option value="patterns">Most patterns</option>
          <option value="accuracy">Best accuracy</option>
        </select>
      </div>

      {/* Bulk cohort */}
      {selected.size > 0 && (
        <div className="card pop flex flex-wrap items-center gap-2 !rounded-2xl border-[var(--toggle)] bg-[var(--sky-soft)] p-3 text-sm">
          <b>{selected.size} selected</b>
          <span className="text-[var(--muted)]">· set cohort:</span>
          <input
            value={bulkCohort}
            onChange={(e) => setBulkCohort(e.target.value)}
            list="cohorts"
            maxLength={40}
            placeholder="e.g. Pilot Dec 2026"
            className="min-w-0 flex-1 basis-40 rounded-full border-[1.5px] border-[var(--outline)]/40 bg-white px-3 py-1.5"
          />
          <datalist id="cohorts">
            {data.cohorts.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <button disabled={busy || !bulkCohort.trim()} onClick={() => void applyCohort(bulkCohort.trim())} className="btn-primary !py-1.5">
            Apply
          </button>
          <button disabled={busy} onClick={() => void applyCohort(null)} className="btn">
            Clear cohort
          </button>
          <button disabled={busy} onClick={() => setSelected(new Set())} className="btn">
            Cancel
          </button>
        </div>
      )}
      {notice && <p className="text-sm font-semibold text-[var(--muted)]">{notice}</p>}

      <p className="text-xs font-semibold text-[var(--muted)]">
        {rows.length} of {data.users.length} users
      </p>

      {/* Table (sm and up) */}
      <div className="card hidden overflow-x-auto !rounded-2xl sm:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--line)] bg-[var(--bg)]/60 text-xs uppercase tracking-wide text-[var(--muted)]">
            <tr>
              <th className="w-10 px-3 py-2.5">
                <input type="checkbox" checked={allShownSelected} onChange={toggleAll} aria-label="Select all shown" />
              </th>
              <th className="px-2 py-2.5">User</th>
              <th className="px-2 py-2.5">Role</th>
              <th className="px-2 py-2.5">Cohort</th>
              <th className="px-2 py-2.5">Joined</th>
              <th className="px-2 py-2.5">Last active</th>
              <th className="px-2 py-2.5">Patterns</th>
              <th className="px-2 py-2.5 text-right">Accuracy</th>
              <th className="px-3 py-2.5 text-right">Messages</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const a = pct(r.drillCorrect, r.drillAttempts);
              return (
                <tr key={r.id} className={`border-b border-[var(--line)] last:border-0 hover:bg-[var(--accent-soft)]/40 ${r.disabled ? "opacity-55" : ""}`}>
                  <td className="px-3 py-2.5">
                    <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggle(r.id)} aria-label={`Select ${r.name}`} />
                  </td>
                  <td className="px-2 py-2.5">
                    <Link href={`/admin/users/${r.id}`} className="flex items-center gap-2.5">
                      <UserAvatar avatar={r.avatar} name={r.name} className="h-9 w-9 text-sm" />
                      <span className="min-w-0">
                        <span className="block truncate font-bold hover:text-[var(--accent)]">
                          {r.name} {r.id === data.meId && <span className="text-xs font-semibold text-[var(--muted)]">(you)</span>}
                        </span>
                        <span className="block truncate text-xs text-[var(--muted)]">{r.email}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-2 py-2.5">
                    <div className="flex flex-col items-start gap-1">
                      <RoleBadge role={r.role} />
                      {r.disabled && <StatusBadge disabled />}
                    </div>
                  </td>
                  <td className="px-2 py-2.5 text-xs">{r.cohort ?? <span className="text-[var(--muted)]">—</span>}</td>
                  <td className="whitespace-nowrap px-2 py-2.5 text-xs">{fmtDate(r.createdAt)}</td>
                  <td className="whitespace-nowrap px-2 py-2.5 text-xs">{ago(r.lastActiveDay)}</td>
                  <td className="px-2 py-2.5">
                    <div className="w-24 text-xs font-semibold tabular-nums">
                      {r.patternsLearned}/{data.patternsTotal}
                      <Bar value={r.patternsLearned} total={data.patternsTotal} className="mt-1" />
                    </div>
                  </td>
                  <td className="px-2 py-2.5 text-right tabular-nums">{a === null ? "—" : `${a}%`}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{r.messagesSent}</td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={9} className="px-3 py-8 text-center text-[var(--muted)]">
                  No users match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Cards (phones) */}
      <div className="space-y-2 sm:hidden">
        {rows.map((r) => {
          const a = pct(r.drillCorrect, r.drillAttempts);
          return (
            <div key={r.id} className={`card flex items-start gap-3 !rounded-2xl p-3 ${r.disabled ? "opacity-55" : ""}`}>
              <input type="checkbox" className="mt-3" checked={selected.has(r.id)} onChange={() => toggle(r.id)} aria-label={`Select ${r.name}`} />
              <Link href={`/admin/users/${r.id}`} className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <UserAvatar avatar={r.avatar} name={r.name} className="h-9 w-9 text-sm" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold">{r.name}</div>
                    <div className="truncate text-xs text-[var(--muted)]">{r.email}</div>
                  </div>
                  <RoleBadge role={r.role} />
                </div>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--muted)]">
                  <span>⭐ {r.patternsLearned}/{data.patternsTotal}</span>
                  <span>🎯 {a === null ? "—" : `${a}%`}</span>
                  <span>💬 {r.messagesSent}</span>
                  <span>🕒 {ago(r.lastActiveDay)}</span>
                  {r.cohort && <span>🏷️ {r.cohort}</span>}
                  {r.disabled && <StatusBadge disabled />}
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
