"use client";

/** Small shared pieces for the admin pages */

export const fmtDate = (iso: string | null | undefined) =>
  iso ? new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** "today", "3 days ago"… for a local day key */
export function ago(day: string | null): string {
  if (!day) return "never";
  const [y, m, d] = day.split("-").map(Number);
  const now = new Date();
  const diff = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - new Date(y, m - 1, d).getTime()) / 86400000);
  return diff <= 0 ? "today" : diff === 1 ? "yesterday" : diff < 30 ? `${diff} days ago` : fmtDate(day);
}

export const pct = (part: number, whole: number) => (whole > 0 ? Math.round((100 * part) / whole) : null);

export function Stat({ icon, label, value, hint }: { icon: string; label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="card !rounded-2xl px-4 py-3" title={hint}>
      <div className="text-xs font-semibold text-[var(--muted)]">
        {icon} {label}
      </div>
      <div className="mt-0.5 text-2xl font-extrabold tabular-nums">{value}</div>
    </div>
  );
}

export function RoleBadge({ role }: { role: "ADMIN" | "LEARNER" }) {
  return role === "ADMIN" ? (
    <span className="rounded-full bg-[var(--sky)] px-2 py-0.5 text-[11px] font-bold">Admin</span>
  ) : (
    <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">Learner</span>
  );
}

export function StatusBadge({ disabled }: { disabled: boolean }) {
  return disabled ? (
    <span className="rounded-full bg-gray-200 px-2 py-0.5 text-[11px] font-bold text-gray-600">Deactivated</span>
  ) : (
    <span className="rounded-full bg-[var(--bubble-user)] px-2 py-0.5 text-[11px] font-bold text-emerald-800">Active</span>
  );
}

/** Thin progress bar with a label */
export function Bar({ value, total, className = "" }: { value: number; total: number; className?: string }) {
  const p = total > 0 ? Math.min(100, (100 * value) / total) : 0;
  return (
    <div className={`h-1.5 overflow-hidden rounded-full bg-[var(--line)] ${className}`}>
      <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${p}%` }} />
    </div>
  );
}

/** JSON request helper: returns the parsed body or throws the API's error message */
export async function api<T = unknown>(url: string, method: string, body?: unknown): Promise<T> {
  const r = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? `Error ${r.status}`);
  return d as T;
}
