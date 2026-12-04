"use client";

import { BADGE_ART } from "./BadgePopup";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Seg } from "./AppShell";
import UserAvatar from "./UserAvatar";
import WardrobeIcon from "./WardrobeIcon";
import type { AppApi } from "./useApp";
import { AVATARS, GENDERS, avatarUrl, type Gender } from "@/lib/avatars";
import type { Badge, ProfileDTO } from "@/lib/profileTypes";
import { SLOTS, WARDROBE, type WardrobeDTO, type WardrobeItemState, type WardrobeSlot } from "@/lib/wardrobe";
import { LEARNED_AT } from "@/lib/phraseTypes";

/** Sequential pink ramp for the activity calendar: empty → most active */
const HEAT = ["#f1e9e2", "#fbd3df", "#f5a3bb", "#e9789a", "#c94f76"];
const heatStep = (n: number) => (n === 0 ? 0 : n < 5 ? 1 : n < 15 ? 2 : n < 30 ? 3 : 4);

export default function ProfileView({ api }: { api: AppApi }) {
  const [profile, setProfile] = useState<ProfileDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [iconSet, setIconSet] = useState<"female" | "male">("female");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Error ${r.status}`))))
      .then((p: ProfileDTO) => {
        setProfile(p);
        setName(p.user.name);
        setIconSet(p.user.avatar?.startsWith("m") || (!p.user.avatar && p.user.gender === "male") ? "male" : "female");
        const n = p.stats.patternsLearned;
        const unlocked = p.badges.filter((b) => b.unlocked).length;
        api.say(
          unlocked === 0
            ? "Let's earn your first badge together! 🌸"
            : n > 0
              ? `${n} pattern${n > 1 ? "s" : ""} learned and ${unlocked} badges! すごい！ ✨`
              : `${unlocked} badge${unlocked > 1 ? "s" : ""} already! Next: learn your first pattern 🌱`,
        );
        api.setMood("happy");
        api.gesture(unlocked > 0 ? "cheer" : "wave");
      })
      .catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once per visit
  }, []);

  const save = async (patch: { name?: string; avatar?: string | null; gender?: Gender | null }) => {
    if (!profile) return;
    setSaving(true);
    setError(null);
    // optimistic: show the change right away
    setProfile({ ...profile, user: { ...profile.user, ...patch } });
    api.updateUser(patch);
    try {
      const res = await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || `Error ${res.status}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  if (error && !profile) return <p className="p-5 text-sm text-red-500">{error}</p>;
  if (!profile) return <p className="p-5 text-sm text-[var(--muted)]">Loading…</p>;

  const { user, stats, calendar, badges } = profile;
  const accuracy = stats.drillAttempts ? Math.round((stats.drillCorrect / stats.drillAttempts) * 100) : null;
  const unlocked = badges.filter((b) => b.unlocked).length;
  const nameChanged = name.trim() && name.trim() !== user.name;

  return (
    <div className="scroll-soft min-h-0 flex-1 overflow-y-auto px-4 py-5">
      {api.toolbarEl &&
        createPortal(
          <span className="card flex h-11 items-center gap-2 !rounded-xl px-4 text-sm font-bold sm:h-12">
            👤 <span className="hidden sm:inline">My profile</span> <span className="font-semibold text-[var(--muted)]">🎖️ {unlocked} / {badges.length}</span>
          </span>,
          api.toolbarEl,
        )}

      <div className="mx-auto max-w-3xl space-y-5">
        {/* Identity */}
        <section className="flex flex-wrap items-center gap-4 rounded-2xl border-[1.5px] border-[var(--line)] bg-gradient-to-br from-white to-[var(--accent-soft)] p-5">
          <span className="rounded-full p-1 ring-4 ring-[var(--pink)]">
            <UserAvatar avatar={user.avatar} name={user.name} className="h-24 w-24 text-4xl" />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (nameChanged) void save({ name: name.trim() });
              }}
              className="flex items-center gap-2"
            >
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                aria-label="Your name"
                className="min-w-0 flex-1 rounded-full border-[1.5px] border-transparent bg-transparent px-2 py-1 text-2xl font-extrabold outline-none hover:border-[var(--line)] focus:border-[var(--outline)] focus:bg-white"
              />
              {nameChanged && (
                <button type="submit" disabled={saving} className="btn-primary !px-4 !py-1.5 text-sm">
                  Save
                </button>
              )}
            </form>
            <div className="truncate px-2 text-sm text-[var(--muted)]">{user.email}</div>
            <div className="px-2 text-xs text-[var(--muted)]">
              Learning since {new Date(user.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
            </div>
          </div>
        </section>
        {error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        {/* Gender + icon */}
        <section className="space-y-4 rounded-2xl border-[1.5px] border-[var(--line)] bg-white p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="w-24 font-bold">Gender</h2>
            <Seg
              value={user.gender ?? ("" as Gender)}
              onChange={(g) => {
                if (g !== "other") setIconSet(g);
                void save({ gender: g });
              }}
              options={GENDERS}
            />
          </div>
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <h2 className="w-24 font-bold">Profile icon</h2>
              <Seg
                value={iconSet}
                onChange={setIconSet}
                options={[
                  ["female", "Female icons"],
                  ["male", "Male icons"],
                ]}
              />
              {user.avatar && (
                <button onClick={() => void save({ avatar: null })} className="chip">
                  Use my initial
                </button>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-8">
              {AVATARS[iconSet].map((id) => {
                const on = user.avatar === id;
                return (
                  <button
                    key={id}
                    onClick={() => void save({ avatar: id })}
                    aria-pressed={on}
                    title={on ? "Your icon" : "Use this icon"}
                    className={`relative aspect-square rounded-full transition hover:-translate-y-0.5 hover:scale-105 ${on ? "ring-4 ring-[var(--accent)] ring-offset-2" : "ring-1 ring-[var(--line)]"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- static icon */}
                    <img src={avatarUrl(id)} alt="" loading="lazy" className="h-full w-full rounded-full object-cover" />
                    {on && (
                      <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-[var(--accent)] text-xs font-bold text-white">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <Wardrobe api={api} />

        {/* Achievements */}
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold">
            🏆 Achievements <span className="jp text-base text-[var(--accent)]">がんばったね</span>
          </h2>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <StatTile label="Patterns learned" value={`${stats.patternsLearned}`} unit={`/ ${stats.patternsTotal}`} sub={`⭐ after ${LEARNED_AT} correct answers`} />
            <StatTile label="Drill accuracy" value={accuracy === null ? "–" : `${accuracy}%`} sub={`${stats.drillCorrect} of ${stats.drillAttempts} correct`} />
            <StatTile label="Day streak" value={`${stats.currentStreak}`} unit={stats.currentStreak === 1 ? "day" : "days"} sub={`🔥 best ${stats.longestStreak} · ${stats.activeDays} active days`} />
            <StatTile label="Messages to Sakura" value={`${stats.messagesSent}`} sub={`${stats.conversations} conversation${stats.conversations === 1 ? "" : "s"}`} />
            <StatTile label="Topics tried" value={`${stats.topicsTried}`} sub="different conversation topics" />
            <StatTile label="Words saved" value={`${stats.wordsSaved}`} sub="in My words" />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border-[1.5px] border-[var(--line)] bg-white p-4">
              <h3 className="mb-3 font-bold">🧩 Yasashii Phrase by level</h3>
              <ul className="space-y-2">
                {stats.levels.map((l) => (
                  <li key={l.level} className="grid grid-cols-[minmax(0,7.5rem)_1fr_auto] items-center gap-2 text-sm">
                    <span className="truncate" title={`Level ${l.level} · ${l.name}`}>
                      <span className="text-[var(--muted)]">Lv{l.level}</span> {l.name}
                    </span>
                    <span className="h-2.5 overflow-hidden rounded-full bg-[var(--accent-soft)]" role="img" aria-label={`${l.learned} of ${l.total} learned`}>
                      <span className="block h-full rounded-full bg-[var(--accent)] transition-[width]" style={{ width: `${l.total ? (l.learned / l.total) * 100 : 0}%` }} />
                    </span>
                    <span className="w-10 text-right tabular-nums text-[var(--muted)]">
                      {l.learned}/{l.total}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <Calendar days={calendar} />
          </div>

          <div>
            <h3 className="mb-2 font-bold">
              🎖️ Badges <span className="text-sm font-semibold text-[var(--muted)]">{unlocked} / {badges.length} unlocked</span>
            </h3>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
              {badges.map((b) => (
                <BadgeCard key={b.id} b={b} reward={WARDROBE.find((i) => i.badgeId === b.id)} />
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function StatTile({ label, value, unit, sub }: { label: string; value: string; unit?: string; sub: string }) {
  return (
    <div className="rounded-2xl border-[1.5px] border-[var(--line)] bg-white px-4 py-3">
      <div className="text-xs font-semibold text-[var(--muted)]">{label}</div>
      <div className="mt-0.5 flex items-baseline gap-1">
        <span className="text-3xl font-extrabold tabular-nums">{value}</span>
        {unit && <span className="text-sm font-semibold text-[var(--muted)]">{unit}</span>}
      </div>
      <div className="mt-0.5 truncate text-xs text-[var(--muted)]" title={sub}>
        {sub}
      </div>
    </div>
  );
}

function Calendar({ days }: { days: ProfileDTO["calendar"] }) {
  const parse = (k: string) => {
    const [y, m, d] = k.split("-").map(Number);
    return new Date(y, m - 1, d);
  };
  const first = parse(days[0].day);
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(first.getFullYear(), first.getMonth(), first.getDate() + i).toLocaleDateString("en-GB", { weekday: "narrow" }));
  const today = days[days.length - 1].day;
  return (
    <div className="rounded-2xl border-[1.5px] border-[var(--line)] bg-white p-4">
      <h3 className="mb-3 font-bold">📅 Last 5 weeks</h3>
      <div className="grid grid-cols-7 gap-1.5">
        {weekdays.map((w, i) => (
          <span key={i} className="text-center text-[10px] font-semibold text-[var(--muted)]">
            {w}
          </span>
        ))}
        {days.map((d) => {
          const n = d.drills + d.messages;
          const label = `${parse(d.day).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}: ${
            n ? `${d.drills} drill${d.drills === 1 ? "" : "s"}, ${d.messages} message${d.messages === 1 ? "" : "s"}` : "no practice"
          }`;
          return (
            <span
              key={d.day}
              title={label}
              aria-label={label}
              className={`aspect-square rounded-md transition hover:scale-110 ${d.day === today ? "ring-2 ring-[var(--outline)] ring-offset-1" : ""}`}
              style={{ background: HEAT[heatStep(n)] }}
            />
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-end gap-1 text-[10px] text-[var(--muted)]">
        Less
        {HEAT.map((c) => (
          <span key={c} className="h-3 w-3 rounded-sm" style={{ background: c }} />
        ))}
        More
      </div>
    </div>
  );
}

function BadgeCard({ b, reward }: { b: Badge; reward?: (typeof WARDROBE)[number] }) {
  return (
    <div
      className={`flex flex-col items-center gap-1 rounded-2xl border-[1.5px] px-3 py-3 text-center transition ${
        b.unlocked ? "border-[var(--pink)] bg-gradient-to-b from-white to-[var(--accent-soft)] shadow-[0_3px_0_rgb(233_120_154/0.2)]" : "border-[var(--line)] bg-white"
      }`}
      title={b.desc}
    >
      {/* Badge artwork (public/img/badges, cropped from img/Bagde); grey until unlocked. Emoji for badges without art */}
      {BADGE_ART.has(b.id) ? (
        // eslint-disable-next-line @next/next/no-img-element -- small static artwork
        <img
          src={`/img/badges/${b.id}.webp`}
          alt=""
          className={`h-24 w-24 drop-shadow-[0_3px_4px_rgb(91_67_57/0.25)] sm:h-28 sm:w-28 ${b.unlocked ? "" : "opacity-45 grayscale"}`}
        />
      ) : (
        <span className={`text-3xl ${b.unlocked ? "" : "opacity-40 grayscale"}`}>{b.icon}</span>
      )}
      <span className="text-sm font-bold leading-tight">{b.title}</span>
      <span className="jp text-[11px] text-[var(--accent)]">{b.jp}</span>
      <span className="text-[11px] leading-snug text-[var(--muted)]">{b.desc}</span>
      {reward && (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--accent)]" title="Wardrobe reward for Sakura">
          🎁 <WardrobeIcon id={reward.id} icon={reward.icon} className="h-5 w-5" /> {reward.name}
        </span>
      )}
      {b.unlocked ? (
        <span className="mt-1 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-white">Unlocked ✓</span>
      ) : (
        <span className="mt-1 w-full">
          <span className="block h-1.5 overflow-hidden rounded-full bg-[var(--line)]">
            <span className="block h-full rounded-full bg-[var(--toggle)]" style={{ width: `${(b.current / b.target) * 100}%` }} />
          </span>
          <span className="text-[10px] tabular-nums text-[var(--muted)]">
            {b.current} / {b.target}
          </span>
        </span>
      )}
    </div>
  );
}

/** Sakura's wardrobe: items unlocked by badges, claimed and worn by Sakura */
function Wardrobe({ api }: { api: AppApi }) {
  const [w, setW] = useState<WardrobeDTO | null>(null);
  const [slot, setSlot] = useState<WardrobeSlot>("outfit");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/wardrobe")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: WardrobeDTO | null) => {
        if (!d) return;
        setW(d);
        // open on a slot that has something to claim
        const first = d.items.find((i) => i.state === "claimable");
        if (first) setSlot(first.slot);
      })
      .catch(() => {});
  }, []);

  const post = async (body: object, key: string) => {
    setBusy(key);
    try {
      const res = await fetch("/api/wardrobe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || `Error ${res.status}`);
      setW(d);
      api.setEquipped(d.equipped);
      api.refreshWardrobe();
      return d as WardrobeDTO;
    } finally {
      setBusy(null);
    }
  };

  const claim = async (item: WardrobeItemState) => {
    await post({ action: "claim", itemId: item.id }, item.id);
    api.gesture("cheer");
    api.setMood("happy");
    api.say(`Thank you! I love my new ${item.name.toLowerCase()} ${item.icon}`);
  };
  const wear = async (s: WardrobeSlot, item: WardrobeItemState | null) => {
    await post({ action: "equip", slot: s, itemId: item?.id ?? null }, item?.id ?? `none-${s}`);
    api.gesture(item ? "wink" : "nod");
    if (item) api.say(`How do I look? ${item.icon}`);
  };

  if (!w) return null;
  const items = w.items.filter((i) => i.slot === slot);
  const owned = w.items.filter((i) => i.state === "owned").length;
  const equippedId = w.equipped[slot];
  const defaultLabel = slot === "background" ? "Classroom" : slot === "hat" ? "No accessory" : "Original";

  return (
    <section className="space-y-3 rounded-2xl border-[1.5px] border-[var(--line)] bg-gradient-to-br from-white to-[var(--sky-soft)] p-5">
      <div className="flex flex-wrap items-baseline gap-2">
        <h2 className="text-xl font-extrabold">
          👗 Sakura&apos;s wardrobe <span className="jp text-base text-[var(--accent)]">きせかえ</span>
        </h2>
        <span className="text-sm font-semibold text-[var(--muted)]">
          {owned} / {w.items.length} items
          {w.claimable > 0 && <span className="ml-1 text-[var(--accent)]">· 🎁 {w.claimable} to claim</span>}
        </span>
      </div>
      <p className="text-xs text-[var(--muted)]">Every badge unlocks something for Sakura. Claim it, then tap an item to dress her up — changes show on the left right away.</p>
      <div className="flex flex-wrap gap-1.5">
        {SLOTS.map((s) => {
          const n = w.items.filter((i) => i.slot === s.id && i.state === "claimable").length;
          return (
            <button key={s.id} onClick={() => setSlot(s.id)} aria-pressed={slot === s.id} className={`chip ${slot === s.id ? "chip-on" : ""}`}>
              {s.icon} {s.label}
              {n > 0 && <span className="ml-1 rounded-full bg-[var(--accent)] px-1.5 text-[10px] text-white">{n}</span>}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {/* the default look */}
        <button
          onClick={() => equippedId && void wear(slot, null)}
          disabled={!!busy}
          className={`flex flex-col items-center gap-1 rounded-2xl border-[1.5px] bg-white px-3 py-3 text-center transition ${!equippedId ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/30" : "border-[var(--line)] hover:-translate-y-0.5 hover:border-[var(--pink)]"}`}
        >
          <span className="text-3xl">✨</span>
          <span className="text-sm font-bold leading-tight">{defaultLabel}</span>
          <span className="text-[10px] font-bold text-[var(--muted)]">{!equippedId ? "Wearing ✓" : "Tap to wear"}</span>
        </button>
        {items.map((item) => {
          const wearing = equippedId === item.id;
          return (
            <div
              key={item.id}
              className={`flex flex-col items-center gap-1 rounded-2xl border-[1.5px] px-3 py-3 text-center transition ${
                item.state === "claimable"
                  ? "border-[var(--accent)] bg-gradient-to-b from-white to-[var(--accent-soft)] shadow-[0_0_0_4px_rgb(233_120_154/0.18)]"
                  : wearing
                    ? "border-[var(--accent)] bg-white ring-2 ring-[var(--accent)]/30"
                    : "border-[var(--line)] bg-white"
              }`}
            >
              <span className="text-3xl">
                <WardrobeIcon id={item.id} icon={item.icon} className="h-16 w-16 sm:h-20 sm:w-20" dim={item.state === "locked"} />
              </span>
              <span className="text-sm font-bold leading-tight">{item.name}</span>
              <span className="jp text-[11px] text-[var(--accent)]">{item.jp}</span>
              {item.state === "locked" && <span className="text-[10px] text-[var(--muted)]">🔒 Badge: {item.badgeTitle}</span>}
              {item.state === "claimable" && (
                <button onClick={() => void claim(item)} disabled={!!busy} className="btn-primary btn-pink mt-1 !px-3 !py-1 text-xs">
                  {busy === item.id ? "…" : "🎁 Claim"}
                </button>
              )}
              {item.state === "owned" &&
                (wearing ? (
                  <span className="mt-1 text-[10px] font-bold text-[var(--accent)]">Wearing ✓</span>
                ) : (
                  <button onClick={() => void wear(slot, item)} disabled={!!busy} className="btn mt-1 !px-3 !py-0.5 text-xs">
                    {busy === item.id ? "…" : "Wear"}
                  </button>
                ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
