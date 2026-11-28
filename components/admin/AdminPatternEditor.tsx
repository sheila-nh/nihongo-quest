"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Formula from "../Formula";
import {
  FORM_LABELS,
  LEVEL_FORM,
  PATTERN_FORMS,
  PLACEHOLDERS,
  emptyDraft,
  type AdminPatternDetail,
  type PatternDraft,
  type PatternForm,
  type PreviewDTO,
  type VocabDTO,
} from "@/lib/contentTypes";
import { LEVEL_NAMES, SLOT_LABELS } from "@/lib/phraseTypes";
import { api, fmtDate } from "./ui";

const input = "w-full rounded-xl border-[1.5px] border-[var(--outline)]/35 bg-white px-3 py-2 outline-none focus:border-[var(--outline)]";

/** Admin: create or edit one Yasashii Phrase pattern, with a live preview of the formula and every drill item */
export default function AdminPatternEditor() {
  const { slug } = useParams<{ slug: string }>();
  const isNew = slug === "new";
  const router = useRouter();
  const [draft, setDraft] = useState<PatternDraft | null>(isNew ? emptyDraft() : null);
  const [saved, setSaved] = useState<string>(isNew ? JSON.stringify(emptyDraft()) : "");
  const [meta, setMeta] = useState<Omit<AdminPatternDetail, "draft"> | null>(null);
  const [vocab, setVocab] = useState<VocabDTO | null>(null);
  const [preview, setPreview] = useState<PreviewDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<VocabDTO>("/api/admin/vocab", "GET").then(setVocab).catch((e) => setError(e.message));
    if (isNew) return;
    api<AdminPatternDetail>(`/api/admin/patterns/${slug}`, "GET")
      .then(({ draft: d, ...m }) => {
        setDraft(d);
        setSaved(JSON.stringify(d));
        setMeta(m);
      })
      .catch((e) => setError(e.message));
  }, [slug, isNew]);

  // Live check + drill preview (debounced)
  useEffect(() => {
    if (!draft) return;
    const t = setTimeout(() => {
      api<PreviewDTO>("/api/admin/patterns/preview", "POST", { draft, isNew })
        .then(setPreview)
        .catch(() => undefined);
    }, 450);
    return () => clearTimeout(t);
  }, [draft, isNew]);

  const dirty = !!draft && JSON.stringify(draft) !== saved;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = <K extends keyof PatternDraft>(k: K, v: PatternDraft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));

  const save = async () => {
    if (!draft) return;
    setBusy(true);
    setMsg(null);
    try {
      if (isNew) {
        await api("/api/admin/patterns", "POST", draft);
        setSaved(JSON.stringify(draft));
        router.replace(`/admin/content/${draft.slug}`);
        return;
      }
      await api(`/api/admin/patterns/${slug}`, "PUT", draft);
      setSaved(JSON.stringify(draft));
      setMeta((m) => (m ? { ...m, editedAt: new Date().toISOString() } : m));
      setMsg("✅ Saved. Furigana and romaji for the examples were regenerated.");
    } catch (e) {
      setMsg(`⚠️ ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const togglePublished = async () => {
    if (!meta) return;
    setBusy(true);
    try {
      await api(`/api/admin/patterns/${slug}`, "PATCH", { published: !meta.published });
      setMeta({ ...meta, published: !meta.published });
      setMsg(meta.published ? "🙈 Hidden from learners (their progress is kept)." : "👀 Now shown to learners.");
    } catch (e) {
      setMsg(`⚠️ ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm(`Delete “${draft?.title}” permanently?`)) return;
    setBusy(true);
    try {
      await api(`/api/admin/patterns/${slug}`, "DELETE");
      router.push("/admin/content");
    } catch (e) {
      setMsg(`⚠️ ${(e as Error).message}`);
      setBusy(false);
    }
  };

  if (error)
    return (
      <div className="space-y-3">
        <Link href="/admin/content" className="btn">← All patterns</Link>
        <div className="card p-4 text-red-600">{error}</div>
      </div>
    );
  if (!draft || !vocab) return <p className="text-[var(--muted)]">Loading…</p>;

  const errors = preview?.errors ?? [];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Link href="/admin/content" className="btn">← All patterns</Link>
        <h1 className="min-w-0 flex-1 truncate text-xl font-extrabold">
          {isNew ? "New pattern" : <span className="jp">{draft.title || slug}</span>}
          {meta && (
            <span className={`ml-2 rounded-full px-2 py-0.5 align-middle text-[11px] font-bold ${meta.published ? "bg-[var(--bubble-user)] text-emerald-800" : "bg-gray-200 text-gray-600"}`}>
              {meta.published ? "Shown" : "Hidden"}
            </span>
          )}
        </h1>
        {meta && (
          <span className="text-xs text-[var(--muted)]">
            👥 {meta.learners} learner{meta.learners === 1 ? "" : "s"} · {meta.editedAt ? `edited ${fmtDate(meta.editedAt)}` : "from the seed file"}
          </span>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-4">
          <Basics draft={draft} set={set} isNew={isNew} />
          <Formulas draft={draft} set={set} />
          <DrillItems draft={draft} set={set} vocab={vocab} />
          <Examples draft={draft} set={set} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <section className="card space-y-3 !rounded-2xl p-4 text-sm">
            <div className="flex items-center gap-2">
              <button disabled={busy || !dirty || errors.length > 0 || !preview} onClick={() => void save()} className="btn-primary flex-1">
                {isNew ? "Create pattern (hidden)" : "💾 Save changes"}
              </button>
              {dirty && <span className="text-xs font-semibold text-amber-700">unsaved</span>}
            </div>
            {msg && <p className="text-xs font-semibold">{msg}</p>}
            {errors.length > 0 && (
              <ul className="space-y-1 rounded-xl bg-red-50 p-2.5 text-xs text-red-700">
                {errors.map((e) => (
                  <li key={e}>⛔ {e}</li>
                ))}
              </ul>
            )}
            {!!preview?.warnings.length && (
              <ul className="space-y-1 rounded-xl bg-amber-50 p-2.5 text-xs text-amber-800">
                {preview.warnings.map((w) => (
                  <li key={w}>⚠️ {w}</li>
                ))}
              </ul>
            )}
            {preview && !errors.length && <p className="text-xs font-semibold text-emerald-700">✓ Every drill item works.</p>}
            {meta && (
              <div className="flex flex-wrap gap-2 border-t border-[var(--line)] pt-3">
                <button disabled={busy} onClick={() => void togglePublished()} className={`btn text-xs ${meta.published ? "" : "btn-pink"}`}>
                  {meta.published ? "🙈 Hide from learners" : "👀 Show to learners"}
                </button>
                <button
                  disabled={busy || meta.learners > 0}
                  onClick={() => void remove()}
                  className="btn text-xs !text-red-600 disabled:!text-[var(--muted)]"
                  title={meta.learners > 0 ? "Learners have practised it: hide it instead" : "Delete permanently"}
                >
                  🗑 Delete
                </button>
              </div>
            )}
          </section>
          <Preview draft={draft} preview={preview} />
        </aside>
      </div>
    </div>
  );
}

type SetFn = <K extends keyof PatternDraft>(k: K, v: PatternDraft[K]) => void;

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-bold text-[var(--muted)]">{label}</span>
      <div className="mt-1">{children}</div>
      {hint && <span className="mt-0.5 block text-[11px] text-[var(--muted)]">{hint}</span>}
    </label>
  );
}

function Basics({ draft, set, isNew }: { draft: PatternDraft; set: SetFn; isNew: boolean }) {
  return (
    <section className="card space-y-3 !rounded-2xl p-4">
      <h2 className="font-extrabold">1 · Basics</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Level">
          <select
            value={draft.level}
            onChange={(e) => {
              const level = Number(e.target.value);
              set("level", level);
              // Follow the level's usual form when the form still matched the old level
              if (draft.form === LEVEL_FORM[draft.level]) set("form", LEVEL_FORM[level]);
            }}
            className={input}
          >
            {Object.entries(LEVEL_NAMES).map(([lv, l]) => (
              <option key={lv} value={lv}>
                Level {lv} · {l.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Verb form shown to the learner">
          <select value={draft.form} onChange={(e) => set("form", e.target.value as PatternForm)} className={input}>
            {PATTERN_FORMS.map((f) => (
              <option key={f} value={f}>
                {FORM_LABELS[f]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Title" hint="As shown to learners, e.g. 〜てください">
          <input value={draft.title} onChange={(e) => set("title", e.target.value)} className={`${input} jp`} maxLength={40} />
        </Field>
        <Field label="Alias" hint="Short English name for the Pattern dropdown, e.g. Please do…">
          <input value={draft.alias} onChange={(e) => set("alias", e.target.value)} className={input} maxLength={60} />
        </Field>
        <Field label="Slug" hint={isNew ? "Permanent id in links, e.g. te-kudasai (can't be changed later)" : "Permanent id (can't be changed)"}>
          <input value={draft.slug} onChange={(e) => set("slug", e.target.value.toLowerCase())} readOnly={!isNew} className={`${input} font-mono text-sm ${isNew ? "" : "bg-gray-50 text-[var(--muted)]"}`} maxLength={60} />
        </Field>
        <Field label="Meaning" hint="One line in English, e.g. Please do ~">
          <input value={draft.meaning} onChange={(e) => set("meaning", e.target.value)} className={input} maxLength={160} />
        </Field>
      </div>
      <Field label="Usage note (💡 tip on the pattern page)">
        <textarea value={draft.note} onChange={(e) => set("note", e.target.value)} rows={2} className={`${input} jp`} maxLength={600} />
      </Field>
    </section>
  );
}

function Formulas({ draft, set }: { draft: PatternDraft; set: SetFn }) {
  const last = useRef<"politeTemplate" | "casualTemplate">("politeTemplate");
  const refs = { politeTemplate: useRef<HTMLInputElement>(null), casualTemplate: useRef<HTMLInputElement>(null) };
  const available = draft.form === "noun" ? ["noun"] : PLACEHOLDERS.filter((p) => p !== "noun");
  const insert = (ph: string) => {
    const k = last.current;
    const el = refs[k].current;
    const v = draft[k];
    const at = el?.selectionStart ?? v.length;
    set(k, `${v.slice(0, at)}{${ph}}${v.slice(el?.selectionEnd ?? at)}`);
    requestAnimationFrame(() => el?.focus());
  };
  return (
    <section className="card space-y-3 !rounded-2xl p-4">
      <h2 className="font-extrabold">2 · Formula</h2>
      {(["politeTemplate", "casualTemplate"] as const).map((k) => (
        <Field key={k} label={k === "politeTemplate" ? "Polite formula (です・ます)" : "Casual formula"}>
          <input
            ref={refs[k]}
            value={draft[k]}
            onFocus={() => (last.current = k)}
            onChange={(e) => set(k, e.target.value)}
            placeholder={draft.form === "noun" ? "{noun}をください" : "{te}ください"}
            className={`${input} jp`}
            maxLength={80}
          />
          {draft[k] && (
            <div className="mt-1.5 scale-90 origin-left">
              <Formula template={draft[k]} />
            </div>
          )}
        </Field>
      ))}
      <div>
        <span className="text-xs font-bold text-[var(--muted)]">Insert a placeholder (into the formula you last clicked)</span>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {available.map((p) => (
            <button key={p} type="button" onClick={() => insert(p)} className="rounded-full border border-[var(--outline)]/30 bg-[var(--sky-soft)] px-2.5 py-0.5 text-xs font-semibold hover:bg-[var(--sky)]" title={SLOT_LABELS[p]}>
              {`{${p}}`} <span className="text-[var(--muted)]">{SLOT_LABELS[p]}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function DrillItems({ draft, set, vocab }: { draft: PatternDraft; set: SetFn; vocab: VocabDTO }) {
  const [q, setQ] = useState("");
  const options = useMemo(() => {
    const all =
      draft.form === "noun"
        ? vocab.nouns.map((n) => ({ key: n.ja, label: n.ja, en: n.en }))
        : vocab.verbs.filter((v) => v.forms[draft.form]).map((v) => ({ key: v.dict, label: v.forms[draft.form], en: v.en }));
    const needle = q.trim().toLowerCase();
    return all.filter((o) => !needle || o.key.includes(needle) || o.label.includes(needle) || o.en.toLowerCase().includes(needle));
  }, [draft.form, vocab, q]);
  const toggle = (k: string) => set("drillItems", draft.drillItems.includes(k) ? draft.drillItems.filter((i) => i !== k) : [...draft.drillItems, k]);
  return (
    <section className="card space-y-3 !rounded-2xl p-4">
      <h2 className="font-extrabold">3 · Drill</h2>
      <Field label="Drill prompt" hint="English cue; “~” becomes the verb or noun meaning, e.g. Please ~. → “Please wait.”">
        <input value={draft.cue} onChange={(e) => set("cue", e.target.value)} className={input} maxLength={160} />
      </Field>
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[var(--muted)]">
            Drill items · {draft.drillItems.length} selected ({draft.form === "noun" ? "nouns" : `verbs that have a ${FORM_LABELS[draft.form]}`})
          </span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="filter" className="ml-auto w-32 rounded-full border border-[var(--outline)]/30 px-3 py-1 text-xs" />
        </div>
        <div className="mt-2 flex max-h-60 flex-wrap gap-1.5 overflow-y-auto">
          {options.map((o) => {
            const on = draft.drillItems.includes(o.key);
            return (
              <button
                key={o.key}
                type="button"
                onClick={() => toggle(o.key)}
                className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${on ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-[var(--line)] bg-white text-[var(--muted)] hover:border-[var(--accent)]"}`}
              >
                {on ? "✓ " : ""}
                <span className="jp">{o.label}</span> <span className="font-normal">{o.en}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-1 text-[11px] text-[var(--muted)]">
          Words come from <code>data/verbs.ts</code>; adding new verbs or nouns still needs a code change.
        </p>
      </div>
    </section>
  );
}

function Examples({ draft, set }: { draft: PatternDraft; set: SetFn }) {
  const ex = draft.examples;
  const update = (i: number, k: "polite" | "casual" | "english", v: string) => set("examples", ex.map((e, j) => (j === i ? { ...e, [k]: v } : e)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...ex];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    set("examples", next);
  };
  return (
    <section className="card space-y-3 !rounded-2xl p-4">
      <h2 className="font-extrabold">4 · Examples</h2>
      {ex.map((e, i) => (
        <div key={i} className="space-y-2 rounded-xl border border-[var(--line)] p-3">
          <div className="flex items-center gap-1 text-xs font-bold text-[var(--muted)]">
            Example {i + 1}
            <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="ml-auto px-1.5 disabled:opacity-25" title="Move up">
              ▲
            </button>
            <button type="button" disabled={i === ex.length - 1} onClick={() => move(i, 1)} className="px-1.5 disabled:opacity-25" title="Move down">
              ▼
            </button>
            <button type="button" disabled={ex.length === 1} onClick={() => set("examples", ex.filter((_, j) => j !== i))} className="px-1.5 text-red-600 disabled:opacity-25" title="Remove">
              ✕
            </button>
          </div>
          <input value={e.polite} onChange={(v) => update(i, "polite", v.target.value)} placeholder="Polite: 少し待ってください。" className={`${input} jp`} maxLength={200} />
          <input value={e.casual} onChange={(v) => update(i, "casual", v.target.value)} placeholder="Casual: ちょっと待って。" className={`${input} jp`} maxLength={200} />
          <input value={e.english} onChange={(v) => update(i, "english", v.target.value)} placeholder="English: Please wait a moment." className={input} maxLength={200} />
        </div>
      ))}
      <button type="button" disabled={ex.length >= 10} onClick={() => set("examples", [...ex, { polite: "", casual: "", english: "" }])} className="btn text-xs">
        ＋ Add example
      </button>
      <p className="text-[11px] text-[var(--muted)]">Furigana and romaji are generated automatically when you save. Wrong readings can be fixed in READING_FIXES (lib/japanese.ts).</p>
    </section>
  );
}

function Preview({ draft, preview }: { draft: PatternDraft; preview: PreviewDTO | null }) {
  return (
    <section className="card space-y-3 !rounded-2xl p-4 text-sm">
      <h2 className="font-extrabold">👀 Preview</h2>
      <div className="rounded-2xl border-[1.5px] border-[var(--line)] p-3">
        {draft.alias && <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">{draft.alias}</div>}
        <div className="jp text-2xl font-extrabold text-[var(--accent)]">{draft.title || "〜…"}</div>
        <div>{draft.meaning}</div>
        {draft.politeTemplate && (
          <div className="mt-2 rounded-xl border-[1.5px] border-dashed border-[var(--pink)] bg-[var(--accent-soft)] px-3 py-2">
            <div className="text-[10px] font-semibold uppercase text-[var(--muted)]">Polite formula</div>
            <Formula template={draft.politeTemplate} />
          </div>
        )}
        {draft.note && <p className="jp mt-2 text-xs text-[var(--muted)]">💡 {draft.note}</p>}
      </div>
      <div>
        <h3 className="mb-1 text-xs font-bold text-[var(--muted)]">Drill prompts and accepted answers ({preview?.drills.length ?? 0})</h3>
        <ul className="max-h-80 space-y-1.5 overflow-y-auto">
          {preview?.drills.map((d) => (
            <li key={d.item} className="rounded-xl bg-[var(--bubble-tutor)] px-3 py-2 text-xs">
              <div className="font-semibold">
                {d.cue}{" "}
                <span className="jp font-normal text-[var(--muted)]">
                  ({d.pieces.map((p) => `${p.form} ${p.label}`).join(", ")})
                </span>
              </div>
              <div className="jp mt-0.5">
                <span className="text-[var(--muted)]">polite</span> {d.polite} · <span className="text-[var(--muted)]">casual</span> {d.casual}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
