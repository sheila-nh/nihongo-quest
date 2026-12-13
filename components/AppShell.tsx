"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import type { AvatarHandle, AvatarMood } from "./Avatar";
import type { AppApi, ShellUser } from "./useApp";
import ConversationView from "./ConversationView";
import PhrasesView from "./PhrasesView";
import HomeView from "./HomeView";
import StudyPlanView from "./StudyPlanView";
import PitchView from "./PitchView";
import StudyDone, { StudyDoneBanner } from "./StudyDone";
import type { StudyPlanDTO } from "@/lib/studyPlan";
import BadgePopup from "./BadgePopup";
import type { BadgeStateDTO } from "@/lib/wardrobe";
import type { ScenarioId } from "@/lib/types";
import WordsView from "./WordsView";
import ProfileView from "./ProfileView";
import UserAvatar from "./UserAvatar";
import { SpeechPlayer } from "@/lib/speech";
import { DEFAULT_SETTINGS, type Settings } from "@/lib/settings";
import type { Vocab } from "@/lib/types";
import { NOTHING_EQUIPPED, itemById, modelUrlFor, type Equipped, type ItemLook, type WardrobeDTO } from "@/lib/wardrobe";
import type { AvatarLook } from "./avatarLook";
import type { PerxonaHandle } from "./PerxonaStage";
import type { PerxonaConfig } from "@/lib/avatarEngine";
import { pickReaction, type PokeReaction, type PokeRegion } from "@/lib/pokeReactions";

const Avatar = dynamic(() => import("./Avatar"), { ssr: false });
const PerxonaStage = dynamic(() => import("./PerxonaStage"), { ssr: false });

type Tab = "home" | "chat" | "phrases" | "words" | "profile" | "pitch";

export default function AppShell() {
  const avatarRef = useRef<AvatarHandle>(null);
  const playerRef = useRef<SpeechPlayer | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();

  // After login: the home road map (also behind the logo)
  // /pitch: Sakura presents the pitch video script (PitchView); header and mode bar hidden for a clean recording
  const [tab, setTab] = useState<Tab>(() => (typeof window !== "undefined" && window.location.pathname === "/pitch" ? "pitch" : "home"));
  const pitch = tab === "pitch";
  // Research study: an enrolled participant who hasn't finished day 5 sees the study plan instead of Home (lib/studyPlan.ts)
  const [studyActive, setStudyActive] = useState(false);
  // Condition B of the latest study day started: Sakura is shown still (Avatar `still`)
  const [studyStill, setStudyStill] = useState(false);
  const [stillOverride, setStillOverride] = useState<boolean | null>(null);
  /** The study status is known (until then Home shows nothing, so study participants never see the normal road map and its tips) */
  const [studyChecked, setStudyChecked] = useState(false);
  const studyActiveRef = useRef(false);
  const stillOverrideRef = useRef<boolean | null>(null);
  useEffect(() => {
    stillOverrideRef.current = stillOverride;
  }, [stillOverride]);
  useEffect(() => {
    studyActiveRef.current = studyActive;
  }, [studyActive]);
  // Finished participants see a completion screen once (what happens next; further learning is optional), then a banner on Home
  const [studyFinished, setStudyFinished] = useState(false);
  const [studyDoneOpen, setStudyDoneOpen] = useState(false);
  const applyStudyPlan = useCallback((plan: StudyPlanDTO | null) => {
    setStudyActive(!!plan?.active);
    setStudyFinished(!!plan?.finished);
    if (plan?.finished) {
      let seen = false;
      try {
        seen = localStorage.getItem("study-done-seen") === "1";
      } catch {}
      if (!seen) setStudyDoneOpen(true);
    }
    const latest = plan?.active ? [...plan.days].reverse().find((d) => (d.status === "started" || d.status === "done") && d.condition) : undefined;
    setStudyStill(latest?.condition === "B");
  }, []);
  useEffect(() => {
    fetch("/api/study/plan")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { plan: StudyPlanDTO | null } | null) => applyStudyPlan(d?.plan ?? null))
      .catch(() => {})
      .finally(() => setStudyChecked(true));
  }, [applyStudyPlan]);
  const [user, setUser] = useState<ShellUser | null>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [equipped, setEquipped] = useState<Equipped>(NOTHING_EQUIPPED);
  // The avatar waits for the learner's outfit, so phones don't download the basic model first and then the real one
  const [equippedKnown, setEquippedKnown] = useState(false);
  const [claimable, setClaimable] = useState(0);
  const [avatarEngine, setAvatarEngine] = useState<"local" | "perxona">("local");
  const [perxona, setPerxona] = useState<PerxonaConfig | null>(null);
  const [perxonaPaused, setPerxonaPaused] = useState<"paused" | "credits" | null>(null);
  const perxonaRef = useRef<PerxonaHandle | null>(null);
  const [bgMissing, setBgMissing] = useState(false);
  const [words, setWords] = useState<Vocab[]>([]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [health, setHealth] = useState<{ provider?: string; ollama: boolean; model: boolean; modelName: string } | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [bubble, setBubble] = useState<string | null>("Hi! Let's practise Japanese together 🌸");
  const [toolbarEl, setToolbarEl] = useState<HTMLElement | null>(null);
  const [stageCornerEl, setStageCornerEl] = useState<HTMLElement | null>(null);
  const [stageTopEl, setStageTopEl] = useState<HTMLElement | null>(null);
  // Bumping convKey remounts ConversationView; patternToStart tells it to open a pattern practice
  const [convKey, setConvKey] = useState(0);
  const [patternToStart, setPatternToStart] = useState<string | null>(null);
  const [scenarioToStart, setScenarioToStart] = useState<ScenarioId | null>(null);
  // Bumping phrasesKey remounts PhrasesView; patternToOpen opens that pattern's page
  const [phrasesKey, setPhrasesKey] = useState(0);
  const [patternToOpen, setPatternToOpen] = useState<string | null>(null);

  useEffect(() => {
    playerRef.current = new SpeechPlayer(
      (v) => avatarRef.current?.setMouth(v),
      (shape) => avatarRef.current?.setMouthShape(shape),
    );
    // With AVATAR_ENGINE=perxona the presenter performs each line (lip-sync, gestures) once it has started
    playerRef.current.setSink({
      ready: () => !!perxonaRef.current?.ready(),
      speak: (audio, text) => perxonaRef.current?.speak(audio, text) ?? Promise.resolve(),
      stop: () => perxonaRef.current?.stop(),
    });
    fetch("/api/me")
      .then((r) => (r.status === 401 ? router.replace("/login") : r.json()))
      .then((d) => {
        if (d && typeof d === "object") {
          setUser(d.user);
          setSettings(d.settings);
          if (d.equipped) setEquipped(d.equipped);
          if (d.avatarEngine) setAvatarEngine(d.avatarEngine);
          if (d.perxona) setPerxona(d.perxona);
          if (d.perxonaPaused) setPerxonaPaused(d.perxonaPaused);
        }
      })
      .catch(() => {})
      .finally(() => setEquippedKnown(true));
    fetch("/api/words")
      .then((r) => (r.ok ? r.json() : []))
      .then(setWords)
      .catch(() => {});
    fetch("/api/health")
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => setHealth({ ollama: false, model: false, modelName: "" }));
    return () => playerRef.current?.stop();
  }, [router]);

  // Sakura waves hello once the avatar component is mounted (the gesture waits for the model to load)
  useEffect(() => {
    const id = setInterval(() => {
      if (!avatarRef.current) return;
      avatarRef.current.gesture("wave");
      clearInterval(id);
    }, 200);
    return () => clearInterval(id);
  }, []);

  const setSetting = useCallback<AppApi["setSetting"]>((k, v) => {
    setSettings((s) => {
      const next = { ...s, [k]: v };
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        void fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) });
      }, 400);
      return next;
    });
  }, []);

  const speak = useCallback<AppApi["speak"]>(
    async (text, opts = {}) => {
      playerRef.current?.unlock();
      if (opts.mood) {
        avatarRef.current?.setMood(opts.mood);
        perxonaRef.current?.setMood(opts.mood);
      }
      const id = opts.id ?? text;
      setSpeakingId(id);
      await playerRef.current?.speak(text, { slow: opts.slow ?? settings.slow, lang: opts.lang });
      setSpeakingId((cur) => (cur === id ? null : cur));
    },
    [settings.slow],
  );

  const saveWord = useCallback((v: Vocab) => {
    setWords((ws) => (ws.some((w) => w.word === v.word) ? ws : [v, ...ws]));
    void fetch("/api/words", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
  }, []);

  const removeWord = useCallback((word: string) => {
    setWords((ws) => ws.filter((w) => w.word !== word));
    void fetch(`/api/words?word=${encodeURIComponent(word)}`, { method: "DELETE" });
  }, []);

  /**
   * Re-check the wardrobe (after drills and messages). Badges that unlocked since the last check pop up with
   * confetti (the first check of a visit only sets the baseline); otherwise Sakura mentions a new claimable item.
   */
  const lastClaimable = useRef<number | null>(null);
  const knownBadges = useRef<Set<string> | null>(null);
  const [badgeQueue, setBadgeQueue] = useState<BadgeStateDTO[]>([]);
  const refreshWardrobe = useCallback(() => {
    fetch("/api/wardrobe")
      .then((r) => (r.ok ? r.json() : null))
      .then((w: WardrobeDTO | null) => {
        if (!w) return;
        const unlockedNow = (w.badges ?? []).filter((b) => b.unlocked);
        const fresh = knownBadges.current ? unlockedNow.filter((b) => !knownBadges.current!.has(b.id)) : [];
        knownBadges.current = new Set(unlockedNow.map((b) => b.id));
        if (fresh.length) {
          setBadgeQueue((q) => [...q, ...fresh]);
          setBubble(`🏅 New badge: ${fresh[0].title}! Well done! 🎉`);
          avatarRef.current?.gesture("cheer");
          avatarRef.current?.setMood("happy");
        } else if (lastClaimable.current !== null && w.claimable > lastClaimable.current) {
          setBubble("🎁 You unlocked something for me! Check my wardrobe in your profile ✨");
          avatarRef.current?.gesture("cheer");
        }
        lastClaimable.current = w.claimable;
        setClaimable(w.claimable);
        setEquipped(w.equipped);
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    refreshWardrobe();
  }, [refreshWardrobe]);

  // What Sakura wears, as render recipes for the avatar, plus the stage background
  // Hairstyle + outfit pick the VRoid variant to load; the hat is a 3D add-on on top
  const modelUrl = modelUrlFor(equipped);
  // Research condition B: the same Sakura model shown still by our own renderer (Perxona can't be frozen), also with
  // AVATAR_ENGINE=perxona; condition A and everyone else get the Perxona presenter
  const stillNow = stillOverride ?? studyStill;
  const usePerxona = avatarEngine === "perxona" && !!perxona && !stillNow;
  // Each uploaded Sakura look is its own Perxona avatar (accessories can't be attached at runtime there): prefer
  // "<hair>_<outfit>_<accessory>" (e.g. Sakura_01_01_02 = basic look with cat ears), then the outfit, then basic
  const modelKey = modelUrl.replace(/^.*\/|\.vrm$/g, "");
  const hatLook = itemById(equipped.hat)?.look;
  const accessoryKey = hatLook && hatLook.kind === "hat" ? (hatLook as Extract<ItemLook, { kind: "hat" }>).source.match(/_(\d{2})\.vrm$/)?.[1] : undefined;
  const perxonaAvatarId = perxona
    ? ((accessoryKey && perxona.avatars[`${modelKey}_${accessoryKey}`]) || perxona.avatars[modelKey] || perxona.avatars.default)
    : "";
  const look = useMemo<AvatarLook>(() => {
    const l = itemById(equipped.hat)?.look;
    return { hat: l && l.kind === "hat" ? (l as Extract<ItemLook, { kind: "hat" }>) : null, tallHair: equipped.hair === "hair-buns" };
  }, [equipped.hat, equipped.hair]);
  const bgItem = itemById(equipped.background);
  const bgLook = bgItem?.look.kind === "background" ? bgItem.look : null;
  useEffect(() => {
    // Background images are added later; until then show the themed gradient with a small label
    if (!bgLook) return;
    const img = new Image();
    img.onload = () => setBgMissing(false);
    img.onerror = () => setBgMissing(true);
    img.src = bgLook.image;
  }, [bgLook]);

  // Click gimmick: Sakura reacts to where she is clicked (only fully when she isn't busy)
  const speakingIdRef = useRef(speakingId);
  useEffect(() => {
    speakingIdRef.current = speakingId;
  });
  const lastReaction = useRef<PokeReaction | null>(null);
  const lastPokeAt = useRef(0);
  const onPoke = useCallback(
    (region: PokeRegion) => {
      // Study participants: every tap is logged with the day and condition (behavioural sign of a social response)
      // (not during the day-1 tutorial, where both versions of Sakura are shown and the day's condition doesn't apply)
      if (studyActiveRef.current && stillOverrideRef.current === null) void fetch("/api/study/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "tap", region }) }).catch(() => {});
      // The local avatar or the Perxona presenter: both play gestures, moods and report when they're busy
      const av = avatarRef.current ?? perxonaRef.current;
      const now = Date.now();
      if (!av || now - lastPokeAt.current < 1500) return; // let the previous reaction play
      lastPokeAt.current = now;
      if (av.isBusy() || speakingIdRef.current) {
        const b = pickReaction("busy", lastReaction.current);
        lastReaction.current = b;
        av.gesture(b.gesture);
        setBubble(`${b.ja} — ${b.en}`);
        return;
      }
      const r = pickReaction(region, lastReaction.current);
      lastReaction.current = r;
      av.setMood(r.mood);
      av.gesture(r.gesture);
      setBubble(`${r.ja} — ${r.en}`);
      if (settings.autoSpeak) void speak(r.ja, { mood: r.mood, id: "poke" });
    },
    [settings.autoSpeak, speak],
  );

  const api: AppApi = useMemo(
    () => ({
      settings,
      setSetting,
      speak,
      stopSpeaking: () => playerRef.current?.stop(),
      prefetchSpeech: (text, lang) => playerRef.current?.prefetch(text, { slow: settings.slow, lang }),
      speakingId,
      setMood: (m: AvatarMood) => {
        avatarRef.current?.setMood(m);
        perxonaRef.current?.setMood(m);
      },
      setListening: (on: boolean) => perxonaRef.current?.setListening(on),
      gesture: (g) => {
        avatarRef.current?.gesture(g);
        perxonaRef.current?.gesture(g);
      },
      setPose: (p) => avatarRef.current?.setPose(p),
      words,
      saveWord,
      removeWord,
      practisePattern: (slug: string) => {
        playerRef.current?.stop();
        setPatternToStart(slug);
        setConvKey((k) => k + 1);
        setTab("chat");
      },
      goHome: () => setTab("home"),
      studyActive,
      setStillOverride,
      openPattern: (slug: string) => {
        playerRef.current?.stop();
        setPatternToOpen(slug);
        setPhrasesKey((k) => k + 1);
        setTab("phrases");
      },
      startTopic: (scenario: ScenarioId) => {
        playerRef.current?.stop();
        setSetting("scenario", scenario);
        setScenarioToStart(scenario);
        setConvKey((k) => k + 1);
        setTab("chat");
      },
      say: setBubble,
      toolbarEl,
      stageCornerEl,
      stageTopEl,
      user,
      updateUser: (u) => setUser((cur) => (cur ? { ...cur, ...u } : cur)),
      equipped,
      setEquipped,
      wardrobeClaimable: claimable,
      refreshWardrobe,
    }),
    [settings, setSetting, speak, speakingId, words, saveWord, removeWord, toolbarEl, stageCornerEl, stageTopEl, user, equipped, claimable, refreshWardrobe, studyActive],
  );

  const offline = health && (!health.ollama || !health.model);
  /** Phones hide the mode pills on My words / Profile, where they don't apply */
  const learning = tab === "chat" || tab === "phrases";

  const userButton = (
    <button
      onClick={() => setShowUserMenu((v) => !v)}
      className="card flex items-center gap-2 !rounded-2xl px-2 py-1.5 max-sm:!border-0 max-sm:!bg-transparent max-sm:!p-1 max-sm:!shadow-none sm:flex-col sm:gap-0.5 sm:px-3"
      title={user?.email}
    >
      <span className="relative rounded-full ring-2 ring-[var(--pink)]">
        <UserAvatar avatar={user?.avatar} name={user?.name} />
        <span
          title={health ? `${health.provider === "openai-compatible" ? "AI gateway" : "Ollama"} ${health.ollama ? "online" : "offline"} · ${health.modelName}` : "Checking…"}
          className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-white ${!health ? "bg-gray-400" : offline ? "bg-red-500" : "bg-emerald-500"}`}
        />
      </span>
      <span className="hidden max-w-24 truncate text-xs font-bold sm:block">{user?.name ?? "…"}</span>
      {claimable > 0 && (
        <span className="absolute -right-1.5 -top-1.5 grid h-6 min-w-6 animate-bounce place-items-center rounded-full bg-[var(--accent)] px-1 text-[11px] font-bold text-white shadow" title={`${claimable} new item${claimable > 1 ? "s" : ""} for Sakura`}>
          🎁{claimable > 1 ? claimable : ""}
        </span>
      )}
    </button>
  );

  const userMenu = showUserMenu && (
              <div className="card pop absolute right-0 top-full z-30 mt-2 w-56 p-3 text-sm">
                <div className="font-bold">{user?.name}</div>
                <div className="truncate text-xs text-[var(--muted)]">{user?.email}</div>
                <div className="mt-2 text-xs text-[var(--muted)]">
                  Sakura: {!health ? "checking…" : offline ? "offline 😴" : `online · ${health.modelName}`}
                </div>
                <button
                  onClick={() => {
                    setTab("profile");
                    setShowUserMenu(false);
                  }}
                  className="btn mt-3 w-full justify-center"
                >
                  👤 My profile{claimable > 0 ? ` · 🎁 ${claimable} new` : ""}
                </button>
                {user?.role === "ADMIN" && (
          <a href="/admin" className="btn mt-2 w-full justify-center">
            🛠️ Admin
          </a>
        )}
        <button
          // Stay on the address the learner is using: behind a tunnel the server only sees localhost,
          // so a server-built callback URL would send phones to https://localhost/login
          onClick={async () => {
            await signOut({ redirect: false });
            window.location.assign("/login");
          }}
          className="btn btn-pink mt-2 w-full justify-center"
        >
                  Sign out
                </button>
              </div>
  );


  return (
    <div className="flex h-dvh flex-col text-[var(--fg)]">
      {badgeQueue[0] && (
        <BadgePopup
          key={badgeQueue[0].id}
          badge={badgeQueue[0]}
          onClose={() => setBadgeQueue((q) => q.slice(1))}
          onClaim={async (itemId, wear) => {
            await fetch("/api/wardrobe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "claim", itemId, wear }) });
            refreshWardrobe();
          }}
        />
      )}
      {/* ── Header ── */}
      <header className={`relative z-20 ${pitch ? "hidden" : "flex"} items-stretch gap-2 border-b border-[var(--line)] bg-white/95 px-3 shadow-[0_2px_10px_rgb(91_67_57/0.06)] sm:gap-4 sm:px-5`}>
        <Logo onClick={() => setTab("home")} />
        <nav className="flex min-w-0 flex-1 items-stretch">
          <HeaderTab
            // During the study, Learn = the five-day plan (Yasashii Phrase and Conversation open after day 5)
            active={tab === "chat" || tab === "phrases" || (studyActive && tab === "home")}
            onClick={() => setTab(studyActive ? "home" : tab === "chat" || tab === "phrases" ? tab : "phrases")}
            icon="/img/icon-learn.png"
            label="Learn"
          />
          <HeaderTab active={tab === "words"} onClick={() => setTab("words")} icon="/img/icon-words.png" label="My words" shortLabel="Words" badge={words.length || undefined} />
        </nav>

        {/* Settings (⚙️ popover below lg) and the profile button; on phones too, so no extra row is needed */}
        <div className="flex items-center gap-1.5 py-1.5 sm:gap-2 sm:py-2">
          <div className="card hidden !rounded-2xl px-3 py-2 lg:block">
            <SettingsGrid settings={settings} setSetting={setSetting} />
          </div>
          <button
            onClick={() => setShowSettings((v) => !v)}
            className="btn h-9 w-9 justify-center !px-0 text-xl max-sm:!border-0 max-sm:!bg-transparent max-sm:!shadow-none sm:h-10 sm:w-10 sm:text-base lg:hidden"
            title="Display settings"
            aria-expanded={showSettings}
          >
            ⚙️
          </button>
          <div className="relative">
            {userButton}
            {userMenu}
          </div>
        </div>

        {showSettings && (
          <div className="card pop absolute right-3 top-full z-30 mt-2 p-3 lg:hidden">
            <SettingsGrid settings={settings} setSetting={setSetting} />
          </div>
        )}
      </header>

      {/* ── Mode bar ── */}
      <div className={`items-center gap-1.5 px-3 pt-2 sm:flex-wrap sm:gap-3 sm:px-5 sm:pt-2 ${pitch ? "hidden" : `sm:flex ${learning ? "flex" : "hidden"}`}`}>
        {/* Yasashii Phrase is the main feature, so it comes first */}
        {!studyActive && <ModeButton active={tab === "phrases"} onClick={() => setTab("phrases")} img="/img/mode-phrase" label="Yasashii Phrase" tint="pink" phoneHidden={!learning} />}
        {!studyActive && <ModeButton active={tab === "chat"} onClick={() => setTab("chat")} img="/img/mode-conversation" label="Conversation" tint="sky" phoneHidden={!learning} />}
        {/* Views portal their own controls (topic picker, progress…) in here */}
        <div ref={setToolbarEl} className="flex min-w-0 flex-1 basis-0 items-center gap-2 empty:hidden sm:flex-wrap" />
      </div>

      {/* ── Stage + content ── */}
      <div className="flex min-h-0 flex-1 flex-col gap-2.5 p-3 sm:gap-4 sm:px-5 sm:pb-5 md:flex-row">
        <section
          className="card stage relative h-[40dvh] min-h-[220px] shrink-0 overflow-hidden md:h-auto md:min-h-0 md:w-[44%] md:max-w-[620px]"
          style={bgLook ? { background: `url(${bgLook.image}) center 40% / cover no-repeat, ${bgLook.placeholder}` } : undefined}
        >
          {usePerxona ? (
            // AVATAR_ENGINE=perxona: Perxona Connect Kit presenter with our uploaded Sakura (the outfit picks the avatar)
            <PerxonaStage
              key={perxonaAvatarId}
              ref={perxonaRef}
              config={perxona!}
              avatarId={perxonaAvatarId}
              className="absolute inset-0"
              onStarted={() => {
                setBubble("こんにちは！ Let's practise together 🌸");
                // Perxona body motions ride on a spoken line, so the hello wave comes with a short greeting
                perxonaRef.current?.gesture("wave");
                if (settings.autoSpeak) void speak("こんにちは！いっしょに練習しましょう！", { mood: "happy", id: "hello" });
              }}
              onPoke={onPoke}
            />
          ) : avatarEngine === "perxona" && perxonaPaused && !stillNow ? (
            // Perxona is off (credits used up or paused): no avatar, no Perxona calls; voice and chat still work
            <div className="absolute inset-0 flex items-center justify-center p-6">
              <div className="max-w-[17rem] rounded-2xl border-[1.5px] border-[var(--outline)]/40 bg-white/90 px-4 py-3 text-center shadow-md">
                <div className="text-2xl">🌙</div>
                <p className="mt-1 text-sm font-bold">
                  {perxonaPaused === "credits" ? "Perxona credits have run out" : "Sakura's 3D avatar is paused"}
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Sakura&apos;s avatar is resting{perxonaPaused === "credits" ? " until the credits renew" : ""}. You can still talk and practise with her as usual.
                </p>
              </div>
            </div>
          ) : (
            <Avatar ref={avatarRef} className="absolute inset-0" look={look} modelUrl={equippedKnown ? modelUrl : undefined} onPoke={onPoke} still={stillNow} framing={avatarEngine === "perxona" ? "perxona" : "default"} />
          )}
          {bgLook && bgMissing && (
            <div className="pointer-events-none absolute right-3 top-3 rounded-full bg-white/70 px-2.5 py-0.5 text-[10px] font-semibold text-[var(--muted)]">
              {bgItem?.icon} {bgItem?.name} · image coming soon
            </div>
          )}
          {avatarEngine === "perxona" && !perxona && !perxonaPaused && equippedKnown && (
            <div className="pointer-events-none absolute right-3 top-10 rounded-full bg-amber-100/90 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800">
              Perxona isn&apos;t configured (PERXONA_CONNECT_PUBLISHABLE_KEY) · showing the local avatar
            </div>
          )}
          {bubble && (
            <div
              key={bubble}
              className="pop absolute left-3 top-3 z-20 max-w-[34%] rounded-2xl border-[1.5px] border-[var(--outline)]/50 bg-white/95 px-3 py-2 text-xs leading-snug shadow-md sm:left-4 sm:top-4 sm:text-sm"
            >
              {bubble}
              <span className="absolute -bottom-[7px] right-5 h-3 w-3 rotate-45 border-b-[1.5px] border-r-[1.5px] border-[var(--outline)]/50 bg-white" />
            </div>
          )}
          <div ref={setStageCornerEl} className="absolute bottom-3 right-3 z-10 empty:hidden" />
          {/* Top-right slot (phones: the pattern's level), opposite Sakura's speech bubble */}
          <div ref={setStageTopEl} className="absolute right-3 top-3 z-10 flex flex-col items-end gap-1 empty:hidden" />
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-full border-[1.5px] border-white/80 bg-[var(--accent)]/90 px-3 py-1 text-xs font-bold text-white shadow">
            🌸 さくら Sakura {speakingId ? <span className="ml-1 hidden animate-pulse sm:inline">♪ 話し中</span> : ""}
          </div>
        </section>

        <main className="card relative flex min-h-0 flex-1 flex-col overflow-hidden">
          {offline && (
            <div className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-600">
              {health.provider === "openai-compatible"
                ? !health.ollama
                  ? "The AI gateway isn't reachable. Check LLM_BASE_URL and LLM_API_KEY in .env."
                  : `Model "${health.modelName || "(LLM_MODEL not set)"}" isn't available on the gateway. Check LLM_MODEL in .env.`
                : !health.ollama
                  ? "Ollama isn't reachable. Start it with `ollama serve`."
                  : `Model ${health.modelName} not found. Run \`ollama pull ${health.modelName}\`.`}
            </div>
          )}
          {tab === "chat" && (
            <ConversationView
              key={convKey}
              api={api}
              patternToStart={patternToStart}
              scenarioToStart={scenarioToStart}
              onPatternStarted={() => {
                setPatternToStart(null);
                setScenarioToStart(null);
              }}
            />
          )}
          {tab === "home" &&
            studyChecked &&
            (studyActive ? (
              <StudyPlanView api={api} onPlan={applyStudyPlan} />
            ) : studyFinished && studyDoneOpen ? (
              <StudyDone
                api={api}
                onContinue={() => {
                  try {
                    localStorage.setItem("study-done-seen", "1");
                  } catch {}
                  setStudyDoneOpen(false);
                }}
              />
            ) : (
              <>
                {studyFinished && <StudyDoneBanner onDetails={() => setStudyDoneOpen(true)} />}
                <HomeView api={api} />
              </>
            ))}
          {tab === "phrases" && <PhrasesView key={phrasesKey} api={api} initialSlug={patternToOpen} onOpened={() => setPatternToOpen(null)} />}
          {tab === "words" && <WordsView api={api} />}
          {tab === "pitch" && <PitchView api={api} />}
          {tab === "profile" && <ProfileView api={api} />}
        </main>
      </div>
    </div>
  );
}

/** The logo takes the learner back to the home road map */
function Logo({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex shrink-0 items-center py-1.5" title="Home: your progress and next lesson">
      {/* eslint-disable-next-line @next/next/no-img-element -- static logo */}
      <img src="/img/logo.png" alt="Nihongo Quest — home" className="h-11 w-auto sm:h-[60px]" />
    </button>
  );
}

function HeaderTab({ active, onClick, icon, label, shortLabel, badge }: { active: boolean; onClick: () => void; icon: string; label: string; shortLabel?: string; badge?: number }) {
  return (
    <button
      onClick={onClick}
      className={`flex shrink-0 items-center gap-1 border-b-[3px] px-1.5 text-sm font-bold transition sm:gap-1.5 sm:px-5 sm:text-base ${
        active ? "border-[var(--toggle)] bg-[var(--sky-soft)] text-[var(--fg)]" : "border-transparent text-[var(--muted)] hover:text-[var(--fg)]"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static tab icon */}
      <img src={icon} alt="" className={`h-7 w-auto transition sm:h-10 ${active ? "" : "opacity-75 grayscale-[35%]"}`} />
      <span className="whitespace-nowrap sm:hidden">{shortLabel ?? label}</span>
      <span className="hidden whitespace-nowrap sm:inline">{label}</span>
      {badge !== undefined && <span className="rounded-full bg-[var(--accent-soft)] px-1.5 text-xs text-[var(--accent)]">{badge}</span>}
    </button>
  );
}

/** Mode button: badge (full colour when active, desaturated otherwise) from sm up; a small icon square on phones, sharing the toolbar row */
function ModeButton({ active, onClick, img, label, tint, phoneHidden }: { active: boolean; onClick: () => void; img: string; label: string; tint: "sky" | "pink"; phoneHidden?: boolean }) {
  const on = tint === "sky" ? "bg-[var(--sky)]" : "bg-[var(--pink)]";
  const off = tint === "sky" ? "bg-[var(--sky-soft)]" : "bg-[var(--accent-soft)]";
  return (
    <>
      <button
        onClick={onClick}
        aria-pressed={active}
        aria-label={label}
        title={label}
        className={`${phoneHidden ? "hidden" : "flex"} h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] transition sm:hidden ${
          active ? `${on} border-[var(--outline)] shadow-[0_2px_0_rgb(91_67_57/0.22)]` : `${off} border-[var(--outline)]/35`
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- static badge used as the button's icon */}
        <img src={`${img}${active ? "" : "-off"}.png`} alt="" className="h-9 w-auto shrink-0" />
      </button>
      <button
        onClick={onClick}
        aria-pressed={active}
        aria-label={label}
        title={label}
        className={`group relative hidden shrink-0 transition sm:block ${active ? "-translate-y-0.5 drop-shadow-[0_4px_0_rgb(91_67_57/0.18)]" : "hover:-translate-y-0.5"}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- static badge */}
        <img src={`${img}${active ? "" : "-off"}.png`} alt="" className="h-20 w-auto sm:h-24 lg:h-[104px]" />
        {/* hovering an inactive badge previews its colour */}
        {!active && (
          // eslint-disable-next-line @next/next/no-img-element -- static badge
          <img src={`${img}.png`} alt="" className="absolute inset-0 h-full w-auto opacity-0 transition group-hover:opacity-60" />
        )}
      </button>
    </>
  );
}

/** Display settings as labelled toggle switches (desktop header card / mobile popover) */
function SettingsGrid({ settings, setSetting, compact }: { settings: Settings; setSetting: AppApi["setSetting"]; compact?: boolean }) {
  const kana = settings.scriptMode !== "romaji";
  const romaji = settings.scriptMode !== "kana";
  // At least one script must stay visible: switching one off turns the other on
  const setScript = (k: boolean, r: boolean) => setSetting("scriptMode", k && r ? "both" : k ? "kana" : r ? "romaji" : kana ? "romaji" : "kana");
  const items: { label: string; on: boolean; toggle: () => void; title: string; disabled?: boolean }[] = [
    { label: "Kana", on: kana, toggle: () => setScript(!kana, romaji), title: "Show Japanese script (hiragana/katakana)" },
    { label: "Romaji", on: romaji, toggle: () => setScript(kana, !romaji), title: "Show romaji under the Japanese" },
    {
      label: "Furigana",
      on: settings.showKanji && kana,
      toggle: () => setSetting("showKanji", !settings.showKanji),
      title: "Show kanji with furigana (small kana on top) instead of kana only",
      disabled: !kana,
    },
    { label: "Translation", on: settings.english, toggle: () => setSetting("english", !settings.english), title: "Show the English translation of Sakura's replies and the examples" },
    { label: "Voice", on: settings.autoSpeak, toggle: () => setSetting("autoSpeak", !settings.autoSpeak), title: "Sakura speaks her replies automatically" },
    { label: "Slow", on: settings.slow, toggle: () => setSetting("slow", !settings.slow), title: "Slower voice" },
  ];
  // 6 switches: 3 per row
  return (
    <div className={compact ? "grid grid-cols-[1.3fr_1fr_1.25fr] gap-x-2 gap-y-1 text-[11px] font-semibold tracking-tight" : "grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-semibold sm:grid-cols-3 lg:gap-y-1"}>
      {items.map((it) => (
        <label key={it.label} title={it.title} className={`flex min-w-0 items-center justify-between gap-1 ${it.disabled ? "opacity-40" : ""}`}>
          <span className="truncate">{it.label}</span>
          <button type="button" role="switch" aria-checked={it.on} disabled={it.disabled} onClick={it.toggle} className={`switch ${compact ? "-mx-1.5 scale-[0.72]" : "scale-90"}`} />
        </label>
      ))}
    </div>
  );
}

export function Seg<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="seg">
      {options.map(([v, label]) => (
        <button key={v} aria-pressed={value === v} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  );
}
