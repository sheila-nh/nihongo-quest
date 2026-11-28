"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { PerxonaConfig } from "@/lib/avatarEngine";
import type { AvatarMood } from "./Avatar";
import type { Gesture } from "./avatarMotion";
import type { PokeRegion } from "@/lib/pokeReactions";

/**
 * Sakura rendered by the Perxona Connect Kit (<sv-presenter>, Catalog mode) with our uploaded Sakura VRM.
 * The app keeps producing Sakura's voice (ElevenLabs / say via /api/tts); each line goes to presentWithAudio(), and
 * Perxona's Motion Director adds lip-sync, gestures and the facial expression from the text and our mood.
 * Browsers only allow audio after a tap, so the presenter starts from a "Start" button on the stage.
 */

type Result = { success: boolean; code: string; message?: string };
type Presenter = HTMLElement & {
  resumeAudioPlayback(): Promise<void>;
  initializeWithConnectKey(key: string, target: { avatarId: string; sceneId: string; voiceId?: string }): Promise<void>;
  presentWithAudio(audio: ArrayBuffer, content: string, options?: { emotion?: string; intensity?: "low" | "neutral" | "high" }): Promise<Result>;
  interruptPresentation(): void;
  setThinking(on: boolean): void;
  setListening(on: boolean): void;
  updateCameraAngle(angle: "fullbody" | "halfbody"): void;
  setExpressionWeight(name: string, weight: number): void;
  resetExpressionWeights(): void;
  updateCameraFOV(offsets: { distance?: number; horizontal?: number; vertical?: number }): void;
};

export type PerxonaHandle = {
  /** True once the presenter is running (until then speech plays through the normal audio path) */
  ready: () => boolean;
  /** Play one line: resolves when Sakura has finished saying it (or it was interrupted) */
  speak: (audio: ArrayBuffer, text: string) => Promise<void>;
  stop: () => void;
  setMood: (mood: AvatarMood) => void;
  setListening: (on: boolean) => void;
  /** Gesture: a facial reaction now, and a body motion on the next line Sakura says */
  gesture: (g: Gesture) => void;
  /** True while a line is playing (tap reactions then stay small) */
  isBusy: () => boolean;
};

/**
 * Our gestures → a short facial reaction. Perxona's body motions can't be played by id on uploaded VRM avatars
 * (playMotion answers "unavailable"), but VRM expressions can be set directly; the spoken line that follows still
 * gets Perxona's talking gestures, and lip-sync runs on top of the expression.
 */
const FACE: Record<Gesture, [string, number]> = {
  pat: ["happy", 1], cheer: ["happy", 0.9], clap: ["happy", 0.9], highFive: ["happy", 0.9], thumbsUp: ["happy", 0.8],
  twirl: ["happy", 1], wave: ["happy", 0.7], startle: ["surprised", 1], wink: ["blinkLeft", 1],
  bow: ["relaxed", 0.8], nod: ["relaxed", 0.7], tilt: ["relaxed", 0.8],
};
const FACE_MS = 2200;

/**
 * Body motions from Perxona's catalog (the VRoid catalog avatar's motions play on our uploaded Sakura too). They only
 * play as a [MOTION id:1] tag inside a spoken line, so a gesture is held and attached to the next line Sakura says.
 */
const BOW = "01K9DZHVKAQNKSHJ7E002GJD7Y"; // Greeting Gen 01
const WAVE = "01K4M95RMT285R6NX9QH1W36H0"; // Greeting 02
const SHY = "01K4M9ABYK571VXG84BACSKK1T"; // Emotion 03
const EXCITED = "01K4M9AQJEPKVX3HDKWWY4BH43"; // Emotion 04
const SOFT = "01K4M966TXRHH1GD1019WK8J0N"; // Emotion 02
const STARTLED = "01K4M91D724K2DRSBFNW8EBPFA"; // Error 01
const THINK = "01K4M92Z65W5MFGHSDWWW2MFWS"; // Showcase 02
const MOTION: Record<Gesture, string> = {
  bow: BOW, wave: WAVE, pat: SHY, wink: SHY,
  cheer: EXCITED, clap: EXCITED, highFive: EXCITED, thumbsUp: EXCITED, twirl: EXCITED,
  startle: STARTLED, tilt: THINK, nod: SOFT,
};
/** A held gesture joins a line only if that line starts soon after (otherwise it's stale) */
const MOTION_HOLD_MS = 6000;

/** Where on the stage the learner tapped (half-body framing: head on top, hands at the sides) */
function regionAt(x: number, y: number): PokeRegion {
  if (y < 0.2) return "headTop";
  if (y < 0.45) return "face";
  if (x < 0.25 || x > 0.75) return "hand";
  return "body";
}

/** Our moods → Perxona's emotion vocabulary (no emotion = no forced facial expression) */
const EMOTION: Partial<Record<AvatarMood, string>> = { happy: "joy", relaxed: "caring", surprised: "surprise", sad: "caring" };

let engine: Promise<void> | null = null;
/** Load the presenter engine once, only from Perxona's CDN over https (it runs with the page's full rights) */
function loadEngine(url: string) {
  if (engine) return engine;
  const { hostname, protocol } = new URL(url);
  if (hostname !== "cdn.perxona.ai" || protocol !== "https:") return Promise.reject(new Error(`Refusing the presenter engine from ${hostname}`));
  engine = new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.type = "module";
    s.src = url;
    s.onload = () => resolve();
    s.onerror = () => {
      engine = null;
      reject(new Error("Presenter engine failed to load"));
    };
    document.head.append(s);
  });
  return engine;
}

/**
 * The learner has tapped Start once on this page: later presenters (an outfit change creates a new one, since each
 * outfit is its own Perxona avatar) start by themselves — the page already has the user activation audio needs.
 */
let startedOnce = false;
/**
 * Browsers allow audio only after the user has interacted with the page. Sakura is shown right away; her voice is
 * unlocked by the first tap or key press anywhere (often the login click already counts, so it's instant).
 */
let audioUnlocked = false;
let currentPresenter: Presenter | null = null;
const audioWaiters = new Set<(on: boolean) => void>();
function unlockOnFirstGesture() {
  const unlock = () => {
    const p = currentPresenter;
    if (!p) return;
    p.resumeAudioPlayback().then(
      () => {
        audioUnlocked = true;
        audioWaiters.forEach((w) => w(true));
        window.removeEventListener("pointerdown", unlock, true);
        window.removeEventListener("keydown", unlock, true);
      },
      () => {},
    );
  };
  window.addEventListener("pointerdown", unlock, true);
  window.addEventListener("keydown", unlock, true);
}

/** Boot one presenter element: unlock audio, load the avatar on our transparent scene, frame the camera */
async function boot(p: Presenter, config: PerxonaConfig, avatarId: string) {
  await loadEngine(config.presenterUrl);
  await customElements.whenDefined("sv-presenter");
  // A freshly created element (outfit change) needs a moment before it accepts calls: "presenter is not ready"
  // means wait and try again, not fail
  const retry = async <T,>(call: () => Promise<T>): Promise<T> => {
    for (let attempt = 0; ; attempt++) {
      try {
        return await call();
      } catch (err) {
        const notReady = /not ready/i.test(err instanceof Error ? err.message : String(err));
        if (!notReady || attempt >= 20 || !p.isConnected) throw err;
        await new Promise((r) => setTimeout(r, 300));
      }
    }
  };
  if (!audioUnlocked) {
    // Without a gesture this may hang or fail: don't wait for it, the first tap unlocks it later
    audioUnlocked = await Promise.race([
      retry(() => p.resumeAudioPlayback()).then(
        () => true,
        () => false,
      ),
      new Promise<boolean>((r) => setTimeout(() => r(false), 800)),
    ]);
    if (!audioUnlocked) unlockOnFirstGesture();
  } else {
    await retry(() => p.resumeAudioPlayback()).catch(() => {});
  }
  await retry(() => p.initializeWithConnectKey(config.connectKey, { avatarId, sceneId: config.sceneId }));
  try {
    // Half body, camera pulled back a little: face and hands both in view on the stage
    p.updateCameraAngle("halfbody");
    p.updateCameraFOV({ distance: 4, horizontal: 0, vertical: 0 });
  } catch {
    /* older engine */
  }
  startedOnce = true;
}

type Props = { config: PerxonaConfig; avatarId: string; className?: string; onStarted?: () => void; onPoke?: (region: PokeRegion) => void };

const PerxonaStage = forwardRef<PerxonaHandle, Props>(function PerxonaStage({ config, avatarId, className, onStarted, onPoke }, ref) {
  const mountRef = useRef<HTMLDivElement>(null);
  const presenterRef = useRef<Presenter | null>(null);
  const readyRef = useRef(false);
  const moodRef = useRef<AvatarMood>("neutral");
  /** Resolves the line that is playing now (PERFORMANCE_END / interrupt) */
  const finishRef = useRef<(() => void) | null>(null);
  const faceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingMotion = useRef<{ id: string; at: number } | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "starting" | "ready" | "failed">("idle");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const [audioOn, setAudioOn] = useState(audioUnlocked);
  const onStartedRef = useRef(onStarted);
  useEffect(() => {
    onStartedRef.current = onStarted;
  });

  // Create the element once per avatar (a presenter can't switch avatars after it has started)
  useEffect(() => {
    const mount = mountRef.current!;
    const el = document.createElement("sv-presenter") as Presenter;
    el.style.cssText = "display:block;width:100%;height:100%";
    mount.appendChild(el);
    presenterRef.current = el;
    currentPresenter = el;
    readyRef.current = false;
    // Handy for tuning the camera from the browser console: __sakura.updateCameraFOV({ distance: 2 })
    (window as unknown as { __sakura?: Presenter }).__sakura = el;
    const finish = () => {
      finishRef.current?.();
      finishRef.current = null;
    };
    const onStatus = (e: Event) => {
      const d = (e as CustomEvent<{ status: string; message?: string }>).detail;
      if (d.status === "Ready") {
        readyRef.current = true;
        setState("ready");
      } else if (d.status === "Failed") {
        readyRef.current = false;
        setState("failed");
        setError(d.message || "The avatar couldn't start");
      }
    };
    const onProgress = (e: Event) => setProgress((e as CustomEvent<{ progress: number }>).detail.progress ?? 0);
    const onRejected = () => {
      readyRef.current = false;
      setState("failed");
      setError("The Perxona key was refused");
    };
    el.addEventListener("PRESENTER_STATUS", onStatus);
    el.addEventListener("ASSET_LOADING_PROGRESS", onProgress);
    el.addEventListener("CONNECT_KEY_REJECTED", onRejected);
    el.addEventListener("PERFORMANCE_END", finish);
    el.addEventListener("ALL_PERFORMANCE_FINISHED", finish);
    let alive = true;
    const fail = (err: unknown) => {
      if (!alive) return;
      setState("failed");
      setError(err instanceof Error ? err.message : String(err));
    };
    // Start straight away (first load and outfit changes): no Start button
    const first = !startedOnce;
    setState("starting");
    boot(el, config, avatarId).then(() => {
      if (!alive) return;
      readyRef.current = true;
      setState("ready");
      setAudioOn(audioUnlocked);
      if (first) onStartedRef.current?.();
    }, fail);
    const onAudio = (on: boolean) => {
      if (alive) setAudioOn(on);
    };
    audioWaiters.add(onAudio);
    return () => {
      alive = false;
      audioWaiters.delete(onAudio);
      if (currentPresenter === el) currentPresenter = null;
      finish();
      el.removeEventListener("PRESENTER_STATUS", onStatus);
      el.removeEventListener("ASSET_LOADING_PROGRESS", onProgress);
      el.removeEventListener("CONNECT_KEY_REJECTED", onRejected);
      el.removeEventListener("PERFORMANCE_END", finish);
      el.removeEventListener("ALL_PERFORMANCE_FINISHED", finish);
      try {
        el.interruptPresentation?.();
      } catch {
        /* not started */
      }
      el.remove();
      presenterRef.current = null;
      readyRef.current = false;
    };
    // config is fixed for the page's lifetime (from /api/me); the element is rebuilt only for a new avatar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [avatarId, config.presenterUrl]);

  const start = async () => {
    const p = presenterRef.current;
    if (!p) return;
    setState("starting");
    setError("");
    try {
      await boot(p, config, avatarId); // inside this tap: unlocks audio for the whole page
      readyRef.current = true;
      setState("ready");
      setAudioOn(audioUnlocked);
      onStarted?.();
    } catch (err) {
      setState("failed");
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  useImperativeHandle(ref, () => ({
    // Speech goes to Perxona only once its audio is unlocked (before that the normal player tries)
    ready: () => readyRef.current && audioUnlocked,
    speak: async (audio, text) => {
      const p = presenterRef.current;
      if (!p || !readyRef.current) return;
      finishRef.current?.();
      p.setThinking(false);
      const emotion = EMOTION[moodRef.current];
      const done = new Promise<void>((resolve) => {
        finishRef.current = resolve;
        // Safety net if an end event never arrives: roughly the clip length (128 kbps MP3) plus a margin
        setTimeout(resolve, Math.min(60_000, (audio.byteLength / 16_000) * 1000 + 4000));
      });
      const held = pendingMotion.current;
      pendingMotion.current = null;
      const content = held && Date.now() - held.at < MOTION_HOLD_MS ? `[MOTION ${held.id}:1] ${text}` : text;
      const r = await p.presentWithAudio(audio, content, emotion ? { emotion, intensity: "neutral" } : undefined);
      if (!r.success) {
        console.warn("[perxona]", r.code, r.message);
        finishRef.current?.();
        finishRef.current = null;
        return;
      }
      await done;
    },
    stop: () => {
      try {
        presenterRef.current?.interruptPresentation();
      } catch {
        /* not started */
      }
      finishRef.current?.();
      finishRef.current = null;
    },
    setMood: (mood) => {
      moodRef.current = mood;
      if (readyRef.current) presenterRef.current?.setThinking(mood === "thinking");
    },
    setListening: (on) => {
      if (readyRef.current) presenterRef.current?.setListening(on);
    },
    gesture: (g) => {
      const p = presenterRef.current;
      if (!p || !readyRef.current) return;
      if (MOTION[g]) pendingMotion.current = { id: MOTION[g], at: Date.now() };
      const face = FACE[g];
      if (!face) return;
      try {
        p.resetExpressionWeights();
        p.setExpressionWeight(face[0], face[1]);
      } catch {
        return;
      }
      if (faceTimer.current) clearTimeout(faceTimer.current);
      faceTimer.current = setTimeout(() => {
        try {
          presenterRef.current?.resetExpressionWeights(); // hand the face back to Perxona's animation
        } catch {
          /* presenter gone */
        }
      }, FACE_MS);
    },
    isBusy: () => !!finishRef.current,
  }));

  const onTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!readyRef.current || !onPoke) return;
    const r = e.currentTarget.getBoundingClientRect();
    onPoke(regionAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height));
  };

  return (
    <div className={className}>
      <div ref={mountRef} className="absolute inset-0 cursor-pointer" onClick={onTap} />
      {state === "ready" && !audioOn && (
        <div className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold shadow">
          🔊 Tap anywhere to hear Sakura
        </div>
      )}
      {state !== "ready" && (
        <div className="absolute inset-0 z-10 grid place-items-center bg-white/30 backdrop-blur-[2px]">
          <div className="flex flex-col items-center gap-2 text-center">
            {state === "starting" ? (
              <p className="rounded-full bg-white/90 px-4 py-2 text-sm font-semibold shadow">
                Sakura is coming… {progress > 0 ? `${Math.round(progress * 100)}%` : ""}
              </p>
            ) : (
              <button onClick={() => void start()} disabled={state === "loading"} className="btn-primary btn-pink shadow-lg">
                {state === "loading" ? "Loading…" : state === "failed" ? "↻ Try again" : "▶ Start with Sakura"}
              </button>
            )}
            {state === "failed" && error && <p className="max-w-[16rem] rounded-xl bg-white/90 px-3 py-1 text-xs text-red-600">{error}</p>}
          </div>
        </div>
      )}
    </div>
  );
});

export default PerxonaStage;
