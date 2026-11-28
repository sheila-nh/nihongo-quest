"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { AdminPatternRow } from "@/lib/contentTypes";
import { FORM_LABELS, type PatternForm } from "@/lib/contentTypes";
import { LEVEL_NAMES } from "@/lib/phraseTypes";
import { Stat, api, fmtDate } from "./ui";

/** Admin: Yasashii Phrase patterns by level — order, show/hide, and links to the editor */
export default function AdminContent() {
  const [rows, setRows] = useState<AdminPatternRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [show, setShow] = useState<"" | "shown" | "hidden">("");
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(() => {
    api<{ patterns: AdminPatternRow[] }>("/api/admin/patterns", "GET")
      .then((d) => setRows(d.patterns))
      .catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  const act = async (slug: string, body: object, ok?: string) => {
    setBusy(slug);
    setNotice(null);
    try {
      await api(`/api/admin/patterns/${slug}`, "PATCH", body);
      if (ok) setNotice(ok);
      load();
    } catch (e) {
      setNotice(`⚠️ ${(e as Error).message}`);
    } finally {
      setBusy(null);
    }
  };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (rows ?? [])
      .filter((r) => !needle || [r.title, r.alias, r.meaning, r.slug].some((t) => t.toLowerCase().includes(needle)))
      .filter((r) => !show || (show === "shown") === r.published);
  }, [rows, q, show]);
  const levels = [...new Set(filtered.map((r) => r.level))].sort((a, b) => a - b);

  if (error) return <div className="card p-4 text-red-600">{error}</div>;
  if (!rows) return <p className="text-[var(--muted)]">Loading patterns…</p>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold">📚 Content · Yasashii Phrase</h1>
          <p className="text-sm text-[var(--muted)]">Patterns learners see in the Pattern dropdown, by level. New patterns start hidden until you show them.</p>
        </div>
        <Link href="/admin/content/new" className="btn-primary">
          ＋ New pattern
        </Link>
      </div>

      <div className="rounded-2xl border-[1.5px] border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        ⚠️ <b>Don&apos;t run <code>npm run seed</code> after editing here.</b> The seed script still rewrites every pattern from <code>data/patterns.ts</code>: it overwrites changes made here, and it deletes patterns created here, including their learners&apos; progress. (How the two should work together is still to be decided.)
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon="🧩" label="Patterns" value={rows.length} />
        <Stat icon="👀" label="Shown" value={rows.filter((r) => r.published).length} />
        <Stat icon="🙈" label="Hidden" value={rows.filter((r) => !r.published).length} />
        <Stat icon="✏️" label="Edited here" value={rows.filter((r) => r.editedAt).length} />
      </div>

      <div className="card flex flex-wrap items-center gap-2 !rounded-2xl p-3 text-sm">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 Search title, alias, meaning or slug" className="min-w-0 flex-1 basis-56 rounded-full border-[1.5px] border-[var(--outline)]/40 px-4 py-2 outline-none focus:border-[var(--outline)]" />
        <div className="seg">
          {([["", "All"], ["shown", "Shown"], ["hidden", "Hidden"]] as const).map(([v, label]) => (
            <button key={v} aria-pressed={show === v} onClick={() => setShow(v)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {notice && <p className="text-sm font-semibold">{notice}</p>}

      {levels.map((lv) => {
        const inLevel = filtered.filter((r) => r.level === lv);
        return (
          <section key={lv} className="card overflow-hidden !rounded-2xl">
            <h2 className="border-b border-[var(--line)] bg-[var(--bg)]/60 px-4 py-2.5 font-extrabold">
              Level {lv} · {LEVEL_NAMES[lv]?.name ?? ""} <span className="text-sm font-semibold text-[var(--muted)]">{inLevel.length}</span>
            </h2>
            <ul>
              {inLevel.map((r, i) => (
                <li key={r.slug} className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-[var(--line)] px-3 py-2.5 last:border-0 ${r.published ? "" : "bg-gray-50"}`}>
                  <div className="flex flex-col">
                    <button disabled={!!busy || !!q || !!show || i === 0} onClick={() => void act(r.slug, { move: -1 })} className="px-1 text-xs text-[var(--muted)] hover:text-[var(--fg)] disabled:opacity-25" title="Move up">
                      ▲
                    </button>
                    <button disabled={!!busy || !!q || !!show || i === inLevel.length - 1} onClick={() => void act(r.slug, { move: 1 })} className="px-1 text-xs text-[var(--muted)] hover:text-[var(--fg)] disabled:opacity-25" title="Move down">
                      ▼
                    </button>
                  </div>
                  <Link href={`/admin/content/${r.slug}`} className={`min-w-0 flex-1 basis-60 ${r.published ? "" : "opacity-60"}`}>
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="jp font-extrabold hover:text-[var(--accent)]">{r.title}</span>
                      <span className="text-sm font-semibold">{r.alias}</span>
                    </div>
                    <div className="truncate text-xs text-[var(--muted)]">{r.meaning}</div>
                  </Link>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span className="rounded-full bg-[var(--sky-soft)] px-2 py-0.5">{FORM_LABELS[r.form as PatternForm] ?? r.form}</span>
                    <span className="rounded-full bg-[var(--bg)] px-2 py-0.5 text-[var(--muted)]" title="Examples · drill items">
                      📝 {r.examples} · 🎯 {r.drillItems}
                    </span>
                    <span className="rounded-full bg-[var(--bg)] px-2 py-0.5 text-[var(--muted)]" title="Learners who practised it">
                      👥 {r.learners}
                    </span>
                    {r.editedAt && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-800" title={`Last edited here: ${fmtDate(r.editedAt)}`}>
                        ✏️ edited
                      </span>
                    )}
                  </div>
                  <div className="ml-auto flex items-center gap-1.5">
                    <button
                      disabled={!!busy}
                      onClick={() => void act(r.slug, { published: !r.published }, r.published ? `“${r.title}” is hidden from learners.` : `“${r.title}” is now shown to learners.`)}
                      className={`btn !py-1 text-xs ${r.published ? "" : "btn-pink"}`}
                    >
                      {r.published ? "🙈 Hide" : "👀 Show"}
                    </button>
                    <Link href={`/admin/content/${r.slug}`} className="btn !py-1 text-xs">
                      ✏️ Edit
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {filtered.length === 0 && <p className="py-6 text-center text-sm text-[var(--muted)]">No patterns match.</p>}
      {(q || show) && <p className="text-xs text-[var(--muted)]">Clear the search and filter to reorder patterns.</p>}
    </div>
  );
}
