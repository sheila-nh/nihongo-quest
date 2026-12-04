"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { VRM, VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";
import type { Expression } from "@/lib/types";
import type { MouthShape } from "@/lib/speech";
import type { PokeRegion } from "@/lib/pokeReactions";
import { GESTURES, POSES, envelope, explainingParts, type Gesture, type Motion, type Pose } from "./avatarMotion";
import { applyLook, hasHeadwear, measureHair, type AvatarLook } from "./avatarLook";
import { loadGltf } from "@/lib/vrmLoad";
import { modelSrc, renderPixelRatio } from "@/lib/device";

export type { Gesture, Pose } from "./avatarMotion";

export type AvatarMood = Expression | "thinking";

export type AvatarHandle = {
  /** Set the facial expression the avatar eases towards */
  setMood: (mood: AvatarMood) => void;
  /** 0..1 mouth openness, driven every frame by the audio analyser while speaking */
  setMouth: (open: number) => void;
  /** Timed Hanna-Barbera mouth shape from the lip-sync cues (null = use the volume-based fallback) */
  setMouthShape: (shape: MouthShape | null) => void;
  /** Play a one-shot gesture (bow, wave, clap, wink, nod, tilt) */
  gesture: (g: Gesture) => void;
  /** Hold a body state until changed (idle, explaining, listening) */
  setPose: (p: Pose) => void;
  /** True while Sakura is talking, listening, explaining or thinking (click reactions then stay small) */
  isBusy: () => boolean;
};

type Props = {
  modelUrl?: string;
  className?: string;
  /** Wardrobe items Sakura is wearing */
  look?: AvatarLook;
  /** The learner clicked Sakura (region found by a raycast on the model) */
  onPoke?: (region: PokeRegion) => void;
  /**
   * Research condition B (docx 20.4): the same Sakura, frozen. She settles into the neutral idle pose (arms down,
   * hair at rest) for ~1.5 s and then stops moving: no gestures, poses, moods, blinking, eye-following or lip-sync.
   * Taps still reach onPoke, so the spoken line plays without any gesture.
   */
  still?: boolean;
  /** "perxona": frame the camera like the Perxona presenter (closer, eyes at ~40% height), so a still Sakura in
   * condition B is the same size and position as the moving Perxona Sakura in condition A */
  framing?: "default" | "perxona";
};
/** Camera for framing="perxona" (relative to the head bone height; tuned against Perxona screenshots) */
const FRAME_PX = { target: 0.01, camera: 0.03, distance: 1.22, narrow: 0.7 };
/** Frames of neutral idle before a still Sakura stops updating (lets the arms come down and the hair settle) */
const STILL_SETTLE_FRAMES = 90;
const NO_LOOK: AvatarLook = { hat: null };

type FaceParts = Partial<Record<string, number>>;

/**
 * Moods built from separate face parts (VRoid "Fcl_EYE_*", "Fcl_BRW_*", "Fcl_MTH_*" morphs): the eyes and brows
 * carry the emotion, the mouth only smiles (closed) while Sakura is silent. The model's own expressions
 * (Fcl_ALL_*) move eyes + brows + mouth together, which either opened the mouth wide (happy) or kept a smile
 * curve on the lips that ruined the お/う shapes.
 */
const MOOD_FACE: Record<AvatarMood, FaceParts> = {
  neutral: { MTH_Fun: 0.45, EYE_Fun: 0.12, BRW_Fun: 0.15 }, // idle: gentle closed-mouth smile
  happy: { EYE_Joy: 0.45, BRW_Joy: 0.55, MTH_Fun: 0.7 },
  relaxed: { EYE_Fun: 0.3, BRW_Fun: 0.35, MTH_Fun: 0.5 },
  surprised: { EYE_Surprised: 0.55, BRW_Surprised: 0.7, MTH_Surprised: 0.35 },
  sad: { EYE_Sorrow: 0.45, BRW_Sorrow: 0.7, MTH_Sorrow: 0.45 },
  thinking: { BRW_Fun: 0.25, EYE_Fun: 0.1, MTH_Fun: 0.2 },
};
/** Expressions added by gestures/poses (avatarMotion `expr`), as face parts */
const EXPR_FACE: Record<string, FaceParts> = {
  happy: MOOD_FACE.happy,
  relaxed: MOOD_FACE.relaxed,
  surprised: MOOD_FACE.surprised,
  /** eyes closed in bliss (head pats) */
  blissful: { EYE_Joy: 0.95, BRW_Joy: 0.5, MTH_Fun: 0.65 },
  /** playful pout */
  pout: { BRW_Angry: 0.55, EYE_Angry: 0.25, MTH_Angry: 0.55 },
};
const FACE_KEYS = [...new Set([...Object.values(MOOD_FACE), ...Object.values(EXPR_FACE)].flatMap((p) => Object.keys(p)))];
/** While talking the mouth parts of the mood are scaled down so the vowel shapes stay clean */
const TALK_MOUTH = 0.12;
/** VRM expressions still used directly (eye direction for thinking, wink) */
const MOOD_EXPR: Record<AvatarMood, Partial<Record<string, number>>> = { neutral: {}, happy: {}, relaxed: {}, surprised: {}, sad: {}, thinking: { lookUp: 0.35 } };

/** Fallback for models without separate face parts: whole-face VRM expressions, capped while talking */
const MOOD_TARGETS: Record<AvatarMood, Partial<Record<string, number>>> = {
  neutral: { relaxed: 0.8 },
  happy: { happy: 0.75 },
  relaxed: { relaxed: 0.7 },
  surprised: { surprised: 0.7 },
  sad: { sad: 0.6 },
  thinking: { relaxed: 0.25, lookUp: 0.35 },
};
const TALK_CAP: Record<string, number> = { happy: 0.2, relaxed: 0.2, sad: 0.2, surprised: 0.2, angry: 0.2 };

const VISEMES = ["aa", "ih", "ou", "ee", "oh"] as const;
/** Idle sway: seconds for one left-right-left rock */
const SWAY_PERIOD = 3.6;

/** Moods that are reactions: they fade back to the idle smile this long after Sakura stops talking */
const REACTION_MOODS: AvatarMood[] = ["happy", "surprised", "sad"];
const REACTION_HOLD = 3.5;

/**
 * Hanna-Barbera mouth shapes (Rhubarb) → this model's five vowel visemes.
 * A = closed lips (M, B, P), B = slightly open with teeth (K, S, T, i), C = open (e), D = wide open (a),
 * E = rounded (o), F = puckered (u, w), G = F/V, H = L, X = rest.
 */
const SHAPE_VISEMES: Record<MouthShape, Partial<Record<(typeof VISEMES)[number], number>>> = {
  A: {},
  B: { ih: 0.4, ee: 0.15 },
  C: { ee: 0.55, aa: 0.25 },
  D: { aa: 0.95 },
  E: { oh: 0.7, ou: 0.25 },
  F: { ou: 0.7, oh: 0.3 },
  G: { ih: 0.25, ou: 0.15 },
  H: { aa: 0.45, ih: 0.15 },
  X: {},
};

const Avatar = forwardRef<AvatarHandle, Props>(function Avatar({ modelUrl, className, look = NO_LOOK, onPoke, still = false, framing = "default" }, ref) {
  const mountRef = useRef<HTMLDivElement>(null);
  const moodRef = useRef<AvatarMood>("neutral");
  const mouthRef = useRef(0);
  const vrmRef = useRef<VRM | null>(null);
  const onPokeRef = useRef(onPoke);
  /** Dev: which region is under a screen point (set by the render effect) */
  const regionAtRef = useRef<(x: number, y: number) => PokeRegion | null>(() => null);
  const loadModelRef = useRef<(url: string) => void>(() => {});
  const [swapping, setSwapping] = useState(false);
  const lookRef = useRef(look);
  /** Set by the render effect: re-frames the camera (more headroom with a hat) */
  const reframeRef = useRef<() => void>(() => {});
  const shapeRef = useRef<MouthShape | null>(null);
  /** Set when a mood is requested, so the render loop restarts the reaction timer */
  const moodSetRef = useRef(false);
  const poseRef = useRef<Pose>("idle");
  /** When the current pose was set (seconds, performance clock): the explaining pose cycles from there */
  const poseSinceRef = useRef(0);
  /** Requested gesture; picked up by the render loop (also queues gestures asked for before the model loads) */
  const gestureReq = useRef<Gesture | null>(null);
  /** Dev only: freeze a gesture at a given progress for screenshots */
  const holdRef = useRef<{ g: Gesture | null; p: number } | null>(null);
  const lastGestureRef = useRef<Gesture | null>(null);
  /** Dev only: force exact expression weights (for comparing faces) */
  const exprOverrideRef = useRef<Record<string, number> | null>(null);
  /** Dev only: freeze the face at raw values (VRM expressions incl. visemes, and Fcl face parts) for documentation */
  const debugFaceRef = useRef<{ expr?: Record<string, number>; parts?: Record<string, number> } | null>(null);
  const framingRef = useRef(framing);
  useEffect(() => {
    framingRef.current = framing;
    reframeRef.current();
  }, [framing]);
  const stillRef = useRef(still);
  const stillFramesRef = useRef(0);
  useEffect(() => {
    stillRef.current = still;
    if (still) {
      // back to neutral, then the render loop settles and freezes
      moodRef.current = "neutral";
      moodSetRef.current = true;
      poseRef.current = "idle";
      gestureReq.current = null;
      shapeRef.current = null;
      mouthRef.current = 0;
      stillFramesRef.current = 0;
    }
  }, [still]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [progress, setProgress] = useState(0);

  useImperativeHandle(ref, () => {
    const handle: AvatarHandle = {
      setMood: (m) => {
        if (stillRef.current) return;
        moodRef.current = m;
        moodSetRef.current = true;
      },
      setMouth: (v) => {
        if (!stillRef.current) mouthRef.current = Math.max(0, Math.min(1, v));
      },
      setMouthShape: (s) => {
        if (!stillRef.current) shapeRef.current = s;
      },
      gesture: (g) => {
        if (stillRef.current) return;
        gestureReq.current = g;
        lastGestureRef.current = g;
      },
      // Restarted on every call, so each lesson section begins with Sakura pointing at the panel
      setPose: (p) => {
        if (stillRef.current) return;
        poseRef.current = p;
        poseSinceRef.current = performance.now() / 1000;
      },
      isBusy: () => poseRef.current !== "idle" || moodRef.current === "thinking" || mouthRef.current > 0.05 || !!shapeRef.current,
    };
    if (process.env.NODE_ENV !== "production") {
      // Dev hook for tuning poses: __sakura.hold("wave", 0.5) / __sakura.hold(null) / __sakura.setPose("explaining")
      (window as unknown as Record<string, unknown>).__sakura = {
        ...handle,
        hold: (g: Gesture | null, p = 0.5) => (holdRef.current = g === undefined ? null : { g, p }),
        release: () => (holdRef.current = null),
        expr: (o: Record<string, number> | null) => (exprOverrideRef.current = o),
        debugFace: (f: { expr?: Record<string, number>; parts?: Record<string, number> } | null) => (debugFaceRef.current = f),
        loadModel: (url: string) => loadModelRef.current(url),
        // Dev: a few live values (neck, arm, spine rotation; mouth and blink) to check that a still Sakura doesn't move
        pose: () => {
          const v = vrmRef.current;
          if (!v) return null;
          const bone = (n: Parameters<typeof v.humanoid.getNormalizedBoneNode>[0]) => v.humanoid.getNormalizedBoneNode(n)?.rotation;
          const r = (x?: number) => Math.round((x ?? 0) * 1e5) / 1e5;
          return { neck: [r(bone("neck")?.x), r(bone("neck")?.z)], arm: r(bone("leftUpperArm")?.z), spine: r(bone("spine")?.z), aa: r(v.expressionManager?.getValue("aa") ?? 0), blink: r(v.expressionManager?.getValue("blink") ?? 0), still: stillRef.current };
        },
        regionAt: (x: number, y: number) => regionAtRef.current(x, y),
        measureHair: () => (vrmRef.current ? measureHair(vrmRef.current) : null),
        /** Try wardrobe items without unlocking them: __sakura.look({ hat: { kind: "hat", source: "/models/Sakura_01_01_02.vrm", fitToHair: true } }) */
        look: (l: Partial<AvatarLook>) => {
          const full = { ...NO_LOOK, ...l };
          lookRef.current = full;
          if (vrmRef.current) applyLook(vrmRef.current, full);
          reframeRef.current();
        },
        state: () => ({ pose: poseRef.current, mood: moodRef.current, lastGesture: lastGestureRef.current, shape: shapeRef.current, mouth: Math.round(mouthRef.current * 100) / 100 }),
      };
    }
    return handle;
  });

  useEffect(() => {
    const mount = mountRef.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(renderPixelRatio());
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 20);
    camera.position.set(0, 1.35, 1.6);
    const lookTarget = new THREE.Vector3(0, 1.3, 0);
    /** What Sakura's eyes follow: near the camera, nudged by glances, the mouse and poses */
    const eyeTarget = new THREE.Object3D();
    scene.add(eyeTarget);
    let headY = 1.4;
    /** Bust shot: back the camera off when the panel is tall/narrow so shoulders stay in view */
    const frame = () => {
      const narrow = Math.max(0, 1.1 - camera.aspect);
      const headroom = hasHeadwear(lookRef.current) ? 0.06 : 0; // keep hats/buns inside the frame
      if (framingRef.current === "perxona") {
        // Matched to the Perxona presenter's half-body camera (updateCameraFOV distance 4) on the same stage
        lookTarget.set(0, headY + FRAME_PX.target + headroom * 0.5, 0);
        camera.position.set(0, headY + FRAME_PX.camera + headroom * 0.5, FRAME_PX.distance + narrow * FRAME_PX.narrow + headroom);
      } else {
        lookTarget.set(0, headY - 0.14 + headroom, 0);
        camera.position.set(0, headY - 0.02 + headroom, 1.55 + narrow * 0.9 + headroom * 1.5);
      }
      camera.lookAt(lookTarget);
    };
    reframeRef.current = frame;
    frame();

    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(0.6, 1.6, 1.4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffd6e7, 0.8);
    rim.position.set(-1, 1.8, -1);
    scene.add(rim);

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      frame();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let vrm: VRM | null = null;
    let disposed = false;
    let loadToken = 0;
    const loader = new GLTFLoader();
    loader.register((parser) => new VRMLoaderPlugin(parser));
    /** Load a VRM and swap it in; the previous model stays visible until the new one is ready (wardrobe changes) */
    const loadModel = (url: string, lite = true) => {
    const token = ++loadToken;
    if (vrm) setSwapping(true);
    const src = lite ? modelSrc(url) : url;
    loadGltf(loader, src, setProgress).then(
      (gltf) => {
        const loaded = gltf.userData.vrm as VRM | undefined;
        if (disposed || token !== loadToken) {
          if (loaded) VRMUtils.deepDispose(loaded.scene);
          return;
        }
        if (!loaded) return setStatus("error");
        if (vrm) {
          scene.remove(vrm.scene);
          VRMUtils.deepDispose(vrm.scene);
        }
        VRMUtils.removeUnnecessaryVertices(gltf.scene);
        VRMUtils.combineSkeletons(gltf.scene);
        VRMUtils.rotateVRM0(loaded); // VRM0 models face -Z; make them face the camera like VRM1
        loaded.scene.traverse((o) => (o.frustumCulled = false));
        scene.add(loaded.scene);
        vrm = loaded;
        vrmRef.current = loaded;
        stillFramesRef.current = 0; // a new outfit settles before a still Sakura freezes again

        // Frame around the head, whatever the model's height
        loaded.update(0);
        const head = loaded.humanoid.getNormalizedBoneNode("head");
        if (head) headY = head.getWorldPosition(new THREE.Vector3()).y;
        frame();
        if (loaded.lookAt) loaded.lookAt.target = eyeTarget;
        applyLook(loaded, lookRef.current);
        // Separate eye/brow/mouth morphs (VRoid "Fcl_EYE_Joy" …) for part-based moods
        faceMorphs.length = 0;
        loaded.scene.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!m.isMesh || !m.morphTargetDictionary || !m.morphTargetInfluences) return;
          const idx: Record<string, number> = {};
          for (const [k, i] of Object.entries(m.morphTargetDictionary)) {
            const mm = k.match(/Fcl_(EYE|BRW|MTH)_(\w+)$/);
            if (mm) idx[`${mm[1]}_${mm[2]}`] = i;
          }
          if (Object.keys(idx).length) faceMorphs.push({ influences: m.morphTargetInfluences, idx });
        });
        hasFaceParts = faceMorphs.some((f) => f.idx.MTH_Fun !== undefined && f.idx.EYE_Joy !== undefined);
        // This model's happy/sad/surprised expressions scale the mouth visemes by (1 − weight), so lip-sync
        // almost vanished while Sakura smiled. Let visemes play at full strength; the smile is softened while
        // speaking instead (see the expression step in the render loop).
        for (const name of ["happy", "sad", "surprised", "angry", "relaxed"]) {
          const ex = loaded.expressionManager?.getExpression(name);
          if (ex) ex.overrideMouth = "none";
        }
        const hips = loaded.humanoid.getNormalizedBoneNode("hips");
        if (hips) hipsRest.copy(hips.position);
        setStatus("ready");
        setSwapping(false);
      },
      (err) => {
        if (disposed || token !== loadToken) return;
        // No lite copy (e.g. a new model before `npm run models:lite`): load the original instead
        if (src !== url) {
          console.warn("[avatar] lite model missing, loading the original:", url);
          return loadModel(url, false);
        }
        console.error("VRM load failed", err);
        setSwapping(false);
        if (!vrm) setStatus("error");
      },
    );
    };
    loadModelRef.current = loadModel;

    // ---- animation state ----
    const clock = new THREE.Clock();
    const exprValues: Record<string, number> = {};
    const hipsRest = new THREE.Vector3();
    let touchedBones = new Set<keyof Motion["bones"]>();
    /** 0..1, eased: how much Sakura is talking (the mouth opens and closes per syllable; the head must not follow that) */
    let talkAmt = 0;
    let nextBlink = 1.5;
    let blinkT = -1;
    let viseme: (typeof VISEMES)[number] = "aa";
    let visemeTimer = 0;
    let raf = 0;
    let reactionAt = 0; // last moment a reaction mood was set or Sakura was talking
    const faceMorphs: { influences: number[]; idx: Record<string, number> }[] = [];
    let hasFaceParts = false;
    const faceValues: Record<string, number> = {};
    // body language
    const poseWeights: Record<string, number> = { explaining: 0, listening: 0, thinking: 0 };
    let gesture: { g: Gesture; start: number } | null = null;
    const look = new THREE.Vector2(); // eased eye offset
    let glance = new THREE.Vector2();
    let nextGlance = 4;
    let glanceUntil = 0;
    // Idle head moves (like the Perxona idle): now and then a small turn, tilt or nod, held a moment, then back
    let headCur: [number, number, number] = [0, 0, 0]; // pitch, yaw, roll (eased)
    let headGoal: [number, number, number] = [0, 0, 0];
    let nextHeadMove = 3;
    let headBackAt = 0;
    const pointer = { x: 0, y: 0, at: -10 };
    const onPointer = (e: PointerEvent) => {
      const r = mount.getBoundingClientRect();
      pointer.x = Math.max(-1.5, Math.min(1.5, ((e.clientX - r.left) / r.width) * 2 - 1));
      pointer.y = Math.max(-1.5, Math.min(1.5, ((e.clientY - r.top) / r.height) * 2 - 1));
      pointer.at = clock.elapsedTime;
    };
    window.addEventListener("pointermove", onPointer);

    // ---- click gimmick: which part of Sakura was clicked? ----
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const hitPoint = (e: MouseEvent): THREE.Vector3 | null => {
      if (!vrm) return null;
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      return raycaster.intersectObject(vrm.scene, true)[0]?.point ?? null; // skinned meshes are hit in their current pose
    };
    const regionOf = (p: THREE.Vector3): PokeRegion => {
      const h = vrm!.humanoid;
      const pos = (b: Parameters<typeof h.getNormalizedBoneNode>[0]) => h.getNormalizedBoneNode(b)?.getWorldPosition(new THREE.Vector3());
      const head = pos("head");
      const hands = [pos("leftHand"), pos("rightHand")].filter(Boolean) as THREE.Vector3[];
      if (hands.some((hp) => hp.distanceTo(p) < 0.11)) return "hand";
      const dy = head ? p.y - head.y : 0;
      if (dy >= 0.15) return "headTop"; // hair above the forehead
      if (dy >= -0.02) return "face";
      return "body";
    };
    regionAtRef.current = (x, y) => {
      const p = hitPoint({ clientX: x, clientY: y } as MouseEvent);
      return p ? regionOf(p) : null;
    };
    const onClick = (e: MouseEvent) => {
      const p = hitPoint(e);
      if (p) onPokeRef.current?.(regionOf(p));
    };
    let lastHover = 0;
    const onHover = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHover < 120) return; // raycasting a skinned model is not free
      lastHover = now;
      renderer.domElement.style.cursor = onPokeRef.current && hitPoint(e) ? "pointer" : "default";
    };
    renderer.domElement.addEventListener("click", onClick);
    renderer.domElement.addEventListener("pointermove", onHover);

    const ease = (name: string, target: number, rate: number, dt: number) => {
      const cur = exprValues[name] ?? 0;
      const v = cur + (target - cur) * Math.min(1, rate * dt);
      exprValues[name] = v;
      vrm?.expressionManager?.setValue(name, v);
    };
    const EXPR_KEYS = ["happy", "relaxed", "surprised", "sad", "angry", "lookUp", "blinkRight"] as const;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.1);
      const t = clock.elapsedTime;

      if (vrm && stillRef.current) {
        // Still Sakura: neutral idle while settling, then the same frame is drawn without updating the model
        if (stillFramesRef.current >= STILL_SETTLE_FRAMES) {
          renderer.render(scene, camera);
          return;
        }
        stillFramesRef.current++;
        pointer.at = -10; // eyes don't follow the pointer
        nextBlink = 99; // no blinking
        blinkT = -1;
        glanceUntil = 0;
        // pushed ahead every settle frame, so glances and head moves resume (later) when she moves again
        nextGlance = t + 5;
        nextHeadMove = t + 4;
        headGoal = [0, 0, 0];
        headCur = [0, 0, 0];
      }
      if (vrm) {
        const h = vrm.humanoid;
        const speaking = mouthRef.current > 0.05;
        // Rises in ~0.3 s and falls slowly, so pauses between syllables and words don't stop/start the head motion
        const talkingNow = speaking || !!shapeRef.current;
        talkAmt += ((talkingNow ? 1 : 0) - talkAmt) * Math.min(1, (talkingNow ? 3 : 0.8) * dt);
        // Soft, slow talking nods: two slow waves (≈0.45 and 0.75 Hz) plus a slight turn, so it never looks mechanical
        const talkNod = talkAmt * (Math.sin(t * 2.8) * 0.014 + Math.sin(t * 4.7 + 1.3) * 0.007);
        const talkTurn = talkAmt * Math.sin(t * 1.7 + 0.4) * 0.02;
        const mood = moodRef.current;
        const hold = holdRef.current;

        // ---- 1. base pose: arms down, breathing, sway, idle weight shift ----
        // Gentle side-to-side rocking (like Perxona's idle): hips shift and tilt, the upper body leans back the
        // other way and the head follows a little; the hair swings on its own (VRM spring bones)
        const sway = Math.sin((t * Math.PI * 2) / SWAY_PERIOD);
        const swayLate = Math.sin((t * Math.PI * 2) / SWAY_PERIOD - 0.6);
        const rot: Motion["bones"] = {
          hips: [0, sway * 0.03, sway * 0.045],
          leftUpperArm: [0, 0, -1.25 + Math.sin(t * 1.1) * 0.02],
          rightUpperArm: [0, 0, 1.25 - Math.sin(t * 1.1 + 0.5) * 0.02],
          leftLowerArm: [0, -0.25, 0],
          rightLowerArm: [0, 0.25, 0],
          spine: [Math.sin(t * 1.6) * 0.015, Math.sin(t * 0.5) * 0.035, Math.sin(t * 0.35) * 0.015 - swayLate * 0.05],
          // shoulders rise and fall a little with the breath
          leftShoulder: [0, 0, Math.sin(t * 1.6) * 0.025],
          rightShoulder: [0, 0, -Math.sin(t * 1.6) * 0.025],
          neck: [Math.sin(t * 0.9) * 0.02 + talkNod, talkTurn, Math.sin(t * 0.6) * 0.015 + swayLate * 0.025],
        };
        const exprAdd: Record<string, number> = {};
        const lookGoal = new THREE.Vector2();

        // Idle head moves: every 4–9 s a small turn / tilt / nod (pitch, yaw, roll in radians), held 1.4–2.6 s, then
        // back to the front; eased so it flows, and halved while she talks (the talking nods carry the head then)
        if (t > nextHeadMove) {
          const MOVES: [number, number, number][] = [
            [0.03, 0.24, 0.07], [0.03, -0.24, -0.07], // look to one side
            [0.07, 0.05, 0.18], [0.07, -0.05, -0.18], // tilt the head (curious)
            [0.13, 0, 0.03], // nod down
            [-0.07, 0.13, 0.05], [-0.07, -0.13, -0.05], // glance up and aside
            [0.05, 0.16, -0.1], [0.05, -0.16, 0.1], // turn with a counter-tilt
          ];
          const m = MOVES[Math.floor(Math.random() * MOVES.length)];
          const scale = 0.75 + Math.random() * 0.4; // never twice exactly the same
          headGoal = [m[0] * scale, m[1] * scale, m[2] * scale];
          headBackAt = t + 1.2 + Math.random() * 1.2;
          nextHeadMove = t + 3 + Math.random() * 3;
        }
        if (t > headBackAt) headGoal = [0, 0, 0];
        const headEase = Math.min(1, 1.9 * dt);
        headCur = [headCur[0] + (headGoal[0] - headCur[0]) * headEase, headCur[1] + (headGoal[1] - headCur[1]) * headEase, headCur[2] + (headGoal[2] - headCur[2]) * headEase];
        // none for a still Sakura (condition B settles facing straight ahead)
        const headAmt = stillRef.current ? 0 : 1 - 0.5 * talkAmt;
        // ...on top of a slow, never-repeating drift (overlapping waves), so the head is never completely still
        const drift: [number, number, number] = [
          Math.sin(t * 0.31) * 0.025 + Math.sin(t * 0.17 + 2.1) * 0.015,
          Math.sin(t * 0.23 + 1.0) * 0.06 + Math.sin(t * 0.41) * 0.03,
          Math.sin(t * 0.27 + 0.5) * 0.04 + Math.sin(t * 0.13 + 3.0) * 0.025,
        ];
        const head: [number, number, number] = [(headCur[0] + drift[0]) * headAmt, (headCur[1] + drift[1]) * headAmt, (headCur[2] + drift[2]) * headAmt];
        rot.neck![0] += head[0] * 0.5;
        rot.neck![1] += head[1] * 0.5;
        rot.neck![2] += head[2] * 0.5;
        rot.head = [head[0] * 0.5, head[1] * 0.5, head[2] * 0.5];
        rot.spine![1] += head[1] * 0.2; // the upper body follows a turn a little
        lookGoal.x += head[1] * 0.6; // eyes lead slightly into the turn

        // Idle eyes: follow the mouse for a few seconds after it moves, otherwise glance around now and then
        if (t - pointer.at < 3) {
          lookGoal.set(pointer.x * 0.45, -pointer.y * 0.3);
          rot.neck![1] += pointer.x * 0.07;
          rot.neck![0] += pointer.y * 0.04;
        } else {
          if (t > nextGlance) {
            const options = [new THREE.Vector2(-0.35, 0.02), new THREE.Vector2(0.35, -0.04), new THREE.Vector2(0.05, -0.18)];
            glance = options[Math.floor(Math.random() * options.length)];
            glanceUntil = t + 1.1;
            nextGlance = t + 5 + Math.random() * 5;
          }
          if (t < glanceUntil) lookGoal.copy(glance);
        }

        const blend = (m: Motion, w: number) => {
          if (w <= 0.001) return;
          for (const [name, target] of Object.entries(m.bones) as [keyof typeof rot, [number, number, number]][]) {
            const cur = rot[name] ?? [0, 0, 0];
            rot[name] = [cur[0] + (target[0] - cur[0]) * w, cur[1] + (target[1] - cur[1]) * w, cur[2] + (target[2] - cur[2]) * w];
          }
          for (const [k, v] of Object.entries(m.expr ?? {})) exprAdd[k] = Math.max(exprAdd[k] ?? 0, v * w);
          if (m.look) lookGoal.lerp(new THREE.Vector2(m.look[0], m.look[1]), w);
        };

        // ---- 2. continuous poses (eased in/out) ----
        const active: Record<string, boolean> = {
          explaining: poseRef.current === "explaining",
          listening: poseRef.current === "listening",
          thinking: mood === "thinking" && poseRef.current === "idle",
        };
        for (const k of Object.keys(poseWeights)) {
          poseWeights[k] = hold ? (active[k] ? 1 : 0) : poseWeights[k] + ((active[k] ? 1 : 0) - poseWeights[k]) * Math.min(1, 3.5 * dt);
          if (k === "explaining") {
            for (const [m, w] of explainingParts(t, performance.now() / 1000 - poseSinceRef.current)) blend(m, poseWeights[k] * w);
          } else blend(POSES[k as keyof typeof POSES](t), poseWeights[k]);
        }

        // ---- 3. one-shot gesture ----
        if (gestureReq.current) {
          gesture = { g: gestureReq.current, start: t };
          gestureReq.current = null;
        }
        if (hold?.g) gesture = { g: hold.g, start: t - hold.p * GESTURES[hold.g].dur };
        else if (hold && !hold.g) gesture = null;
        if (gesture) {
          const def = GESTURES[gesture.g];
          const p = (t - gesture.start) / def.dur;
          if (p >= 1) gesture = null;
          else blend(def.at(p, t), envelope(p, def.attack, def.release));
        }

        // write bones (hips: tiny side-to-side weight shift)
        for (const [name, r] of Object.entries(rot) as [Parameters<typeof h.getNormalizedBoneNode>[0], [number, number, number]][]) {
          h.getNormalizedBoneNode(name)?.rotation.set(r[0], r[1], r[2]);
        }
        // Bones a gesture moved (e.g. the hips in a twirl) go back to rest once no motion drives them
        for (const name of touchedBones) if (!(name in rot)) h.getNormalizedBoneNode(name)?.rotation.set(0, 0, 0);
        touchedBones = new Set(Object.keys(rot) as (keyof typeof rot)[]);
        const hips = h.getNormalizedBoneNode("hips");
        if (hips) hips.position.set(hipsRest.x + Math.sin(t * 0.35) * 0.006 + sway * 0.018, hipsRest.y, hipsRest.z);

        // eyes: ease towards the goal, expressed as a point near the camera
        look.lerp(lookGoal, hold ? 1 : Math.min(1, 5 * dt));
        eyeTarget.position.set(camera.position.x + look.x, camera.position.y + look.y, camera.position.z);

        // ---- expressions: mood + gesture/pose additions ----
        // While talking, mouth-heavy expressions are capped so they don't fight the visemes (the eyes still smile)
        const talking = speaking || !!shapeRef.current;
        // Reactions (happy, surprised, sad) fade back to the idle smile once she has finished talking
        if (moodSetRef.current || talking) {
          reactionAt = t;
          moodSetRef.current = false;
        }
        if (REACTION_MOODS.includes(moodRef.current) && t - reactionAt > REACTION_HOLD && !hold) moodRef.current = "neutral";
        const faceMood = moodRef.current;
        const faceGoal: Record<string, number> = {};
        if (hasFaceParts) {
          // Part-based face: mood + gesture expressions, mouth smile almost off while talking
          const add = (parts: FaceParts, w = 1) => {
            for (const [k, v] of Object.entries(parts)) faceGoal[k] = Math.max(faceGoal[k] ?? 0, (v ?? 0) * w);
          };
          add(MOOD_FACE[faceMood]);
          for (const [k, w] of Object.entries(exprAdd)) if (EXPR_FACE[k]) add(EXPR_FACE[k], w);
          if (talking) for (const k of Object.keys(faceGoal)) if (k.startsWith("MTH_")) faceGoal[k] *= TALK_MOUTH;
          const vrmGoal = exprOverrideRef.current ?? MOOD_EXPR[faceMood];
          for (const k of EXPR_KEYS) {
            const isFaceExpr = k === "happy" || k === "relaxed" || k === "surprised" || k === "sad" || k === "angry";
            ease(k, isFaceExpr && !exprOverrideRef.current ? 0 : Math.min(1, Math.max(vrmGoal[k] ?? 0, isFaceExpr ? 0 : (exprAdd[k] ?? 0))), hold ? 99 : 6, dt);
          }
        } else {
          const targets = exprOverrideRef.current ?? MOOD_TARGETS[faceMood];
          for (const k of EXPR_KEYS) {
            let target = Math.min(1, Math.max(targets[k] ?? 0, exprAdd[k] ?? 0));
            if (talking && TALK_CAP[k] !== undefined) target = Math.min(target, TALK_CAP[k]);
            ease(k, target, hold ? 99 : 6, dt);
          }
        }

        // Blinking (skip while strongly happy or winking — the eyes are already closed)
        nextBlink -= dt;
        if (nextBlink <= 0 && blinkT < 0) {
          blinkT = 0;
          nextBlink = 2 + Math.random() * 4;
        }
        let blink = 0;
        if (blinkT >= 0) {
          blinkT += dt;
          blink = Math.sin(Math.min(1, blinkT / 0.15) * Math.PI);
          if (blinkT >= 0.15) blinkT = -1;
        }
        const eyesClosedAlready = (exprValues.happy ?? 0) > 0.5 || (faceValues.EYE_Joy ?? 0) > 0.6 || (exprValues.blinkRight ?? 0) > 0.3;
        vrm.expressionManager?.setValue("blink", eyesClosedAlready ? 0 : blink);

        // Lip-sync: timed mouth shapes from Rhubarb when available; otherwise volume drives openness
        // and the vowel changes every ~110 ms (fallback for the browser voice)
        const shape = shapeRef.current;
        if (shape) {
          const w = SHAPE_VISEMES[shape];
          for (const v of VISEMES) ease(v, w[v] ?? 0, 24, dt);
        } else {
          visemeTimer -= dt;
          if (visemeTimer <= 0) {
            visemeTimer = 0.09 + Math.random() * 0.06;
            viseme = speaking ? VISEMES[Math.floor(Math.random() * VISEMES.length)] : "aa";
          }
          const open = mouthRef.current;
          for (const v of VISEMES) ease(v, v === viseme ? open * (v === "aa" ? 1 : 0.8) : 0, 18, dt);
        }

        const dbg = debugFaceRef.current;
        if (dbg) {
          // Documentation snapshots: exact raw face values, nothing else
          for (const k of [...EXPR_KEYS, ...VISEMES, "blink"]) vrm.expressionManager?.setValue(k, dbg.expr?.[k] ?? 0);
        }
        vrm.update(dt);
        if (dbg) {
          // only the mood parts — the vowel morphs (MTH_A…O) belong to the viseme expressions
          for (const k of new Set([...FACE_KEYS, ...Object.keys(dbg.parts ?? {})]))
            for (const f of faceMorphs) if (f.idx[k] !== undefined) f.influences[f.idx[k]] = dbg.parts?.[k] ?? 0;
          renderer.render(scene, camera);
          return;
        }

        // Face parts are written after the expression manager (it only touches the morphs its expressions bind)
        if (hasFaceParts) {
          for (const k of FACE_KEYS) {
            const cur = faceValues[k] ?? 0;
            const v = cur + ((faceGoal[k] ?? 0) - cur) * (hold ? 1 : Math.min(1, 9 * dt));
            faceValues[k] = v;
            for (const f of faceMorphs) if (f.idx[k] !== undefined) f.influences[f.idx[k]] = v;
          }
        }
      }
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      renderer.domElement.removeEventListener("click", onClick);
      renderer.domElement.removeEventListener("pointermove", onHover);
      ro.disconnect();
      if (vrm) {
        scene.remove(vrm.scene);
        VRMUtils.deepDispose(vrm.scene);
      }
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
    // The scene is created once; model changes go through loadModel (effect below)
  }, []);

  // Load / swap the model whenever the URL changes (hair & outfit variants)
  useEffect(() => {
    if (modelUrl) loadModelRef.current(modelUrl);
  }, [modelUrl]);

  useEffect(() => {
    onPokeRef.current = onPoke;
  });

  // Dress Sakura whenever the equipped items change
  useEffect(() => {
    lookRef.current = look;
    if (vrmRef.current) applyLook(vrmRef.current, look);
    reframeRef.current();
  }, [look]);

  return (
    <div ref={mountRef} className={className ?? "relative h-full w-full"}>
      {swapping && status === "ready" && (
        <div className="pointer-events-none absolute bottom-3 right-3 z-10 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-[var(--muted)] shadow">
          ✨ Sakura is changing… {progress ? `${progress}%` : ""}
        </div>
      )}
      {status !== "ready" && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-[var(--muted)]">
          {status === "loading" ? (
            <span>Loading Sakura… {progress ? `${progress}%` : ""}</span>
          ) : (
            <span className="max-w-xs px-6 text-center">
              Couldn&apos;t load the avatar. Put a VRM model at <code>public/models/avatar.vrm</code> (run{" "}
              <code>npm run avatar</code>).
            </span>
          )}
        </div>
      )}
    </div>
  );
});

export default Avatar;
