import type { VRMHumanBoneName } from "@pixiv/three-vrm";

/**
 * Procedural body language for Sakura (no animation files needed).
 * Rotations are Euler XYZ on VRM *normalized* bones (T-pose = all zeros, model facing +Z / the camera):
 *   • upper arms: z lowers/raises (left arm: −z = down, right arm: +z = down), y swings forward
 *     (left −y, right +y), so both arms mirror each other
 *   • spine / chest / neck: +x leans forward (bow, nod), +y turns towards the viewer's right, +z tilts
 */
export type Gesture = "bow" | "wave" | "clap" | "cheer" | "thumbsUp" | "wink" | "nod" | "tilt" | "pat" | "startle" | "highFive" | "twirl";
/** Continuous body states; "thinking" follows the thinking mood automatically */
export type Pose = "idle" | "explaining" | "listening";

type V3 = [number, number, number];
export type Motion = {
  bones: Partial<Record<VRMHumanBoneName, V3>>;
  /** Facial expressions to add (0..1), on top of the mood */
  expr?: Record<string, number>;
  /** Where the eyes look, as an offset from the camera (metres, x = viewer's right, y = up) */
  look?: [number, number];
};

type GestureDef = { dur: number; attack: number; release: number; at: (p: number, t: number) => Motion };

const curl = (side: "left" | "right", amount: number, withIndex = false): Motion["bones"] => {
  const z = side === "left" ? -amount : amount;
  const out: Motion["bones"] = {};
  for (const f of withIndex ? (["Index", "Middle", "Ring", "Little"] as const) : (["Middle", "Ring", "Little"] as const)) {
    out[`${side}${f}Proximal` as VRMHumanBoneName] = [0, 0, z];
    out[`${side}${f}Intermediate` as VRMHumanBoneName] = [0, 0, z * 0.9];
  }
  return out;
};

const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export const GESTURES: Record<Gesture, GestureDef> = {
  /** お辞儀: a polite bow with hands together in front */
  bow: {
    dur: 2.4,
    attack: 0.3,
    release: 0.3,
    at: () => ({
      bones: {
        spine: [0.22, 0, 0],
        chest: [0.16, 0, 0],
        neck: [0.22, 0, 0],
        leftUpperArm: [0, -0.32, -1.18],
        rightUpperArm: [0, 0.32, 1.18],
        leftLowerArm: [0, -0.95, 0],
        rightLowerArm: [0, 0.95, 0],
      },
      expr: { happy: 0.45 },
      look: [0, -0.5],
    }),
  },
  /** Friendly hello wave with the right hand */
  wave: {
    dur: 2.6,
    attack: 0.18,
    release: 0.22,
    at: (_p, t) => ({
      bones: {
        rightUpperArm: [0, 0.55, 0.6],
        rightLowerArm: [0, 0.2, -1.85 + Math.sin(t * 11) * 0.3],
        rightHand: [0, 0, 0.1],
        neck: [0, -0.04, 0.09],
      },
      expr: { happy: 0.65 },
    }),
  },
  /** Applause: hands in front, opening and closing */
  clap: {
    dur: 1.9,
    attack: 0.15,
    release: 0.25,
    at: (_p, t) => {
      const c = Math.abs(Math.sin(t * 9)) * 0.4;
      return {
        bones: {
          leftUpperArm: [0, -0.68, -0.98],
          rightUpperArm: [0, 0.68, 0.98],
          leftLowerArm: [0, -1.72, c],
          rightLowerArm: [0, 1.72, -c],
          spine: [0.04, 0, 0],
        },
        expr: { happy: 0.85 },
      };
    },
  },
  /** "Ta-da!": both palms open, a little bounce */
  cheer: {
    dur: 1.8,
    attack: 0.18,
    release: 0.28,
    at: (_p, t) => ({
      bones: {
        leftUpperArm: [0, -0.68, -0.98],
        rightUpperArm: [0, 0.68, 0.98],
        leftLowerArm: [0, -1.45, 0.75],
        rightLowerArm: [0, 1.45, -0.75],
        spine: [0.03 + Math.abs(Math.sin(t * 6)) * 0.03, 0, 0],
        neck: [0, 0, 0.06],
      },
      expr: { happy: 0.9 },
    }),
  },
  /** 👍 next to the shoulder */
  thumbsUp: {
    dur: 1.9,
    attack: 0.2,
    release: 0.28,
    at: () => ({
      bones: {
        rightUpperArm: [0, 1.15, 0.85],
        rightLowerArm: [0, 1.6, -1.25],
        rightHand: [0, 0, -0.3],
        ...curl("right", 1.3, true),
        neck: [0, -0.05, 0.08],
      },
      expr: { happy: 0.7 },
    }),
  },
  /** A playful wink */
  wink: {
    dur: 1.0,
    attack: 0.25,
    release: 0.35,
    at: () => ({ bones: { neck: [0.02, 0, 0.12] }, expr: { blinkRight: 1, happy: 0.35 } }),
  },
  /** うんうん — two small nods */
  nod: {
    dur: 1.0,
    attack: 0.1,
    release: 0.2,
    at: (p) => ({ bones: { neck: [Math.abs(Math.sin(p * Math.PI * 2)) * 0.16, 0, 0] } }),
  },
  /** A puzzled / gentle head tilt ("hmm, almost!") */
  tilt: {
    dur: 1.7,
    attack: 0.25,
    release: 0.3,
    at: () => ({ bones: { neck: [0.03, -0.08, -0.2], spine: [0, 0, -0.03] }, expr: { relaxed: 0.35 }, look: [-0.2, 0.05] }),
  },
  // ---- reactions when the learner clicks Sakura (see lib/pokeReactions.ts) ----
  /** なでなで: leans into a head pat, eyes closed happily */
  pat: {
    dur: 1.9,
    attack: 0.2,
    release: 0.3,
    at: (_p: number, t: number) => ({
      bones: { neck: [0.13, 0, 0.12 + Math.sin(t * 5) * 0.03], spine: [0.04, 0, 0.03] },
      expr: { blissful: 1 },
      look: [0, -0.2],
    }),
  },
  /** Poked on the cheek: startled, then a playful pout with the head turned away */
  startle: {
    dur: 1.9,
    attack: 0.08,
    release: 0.3,
    at: (p: number) => {
      const pout = smooth((p - 0.25) / 0.2);
      return {
        bones: {
          spine: [-0.07 * (1 - pout), 0, 0],
          neck: [-0.08 * (1 - pout), -0.32 * pout, -0.08 * pout],
          leftUpperArm: [0, -0.35 * (1 - pout), -1.05],
          rightUpperArm: [0, 0.35 * (1 - pout), 1.05],
        },
        expr: { surprised: 1 - pout, pout },
        look: [-0.4 * pout, 0],
      };
    },
  },
  /** High five: right palm up and forward */
  highFive: {
    dur: 1.8,
    attack: 0.15,
    release: 0.25,
    at: (p: number) => ({
      bones: {
        rightUpperArm: [0, 0.75, 0.45],
        rightLowerArm: [0, 0.35 + Math.sin(Math.min(1, p * 2.5) * Math.PI) * 0.25, -1.65],
        rightHand: [0, 0, 0.15],
        spine: [0.03, -0.05, 0],
      },
      expr: { happy: 0.9 },
    }),
  },
  /** くるっ: a full turn on the spot */
  twirl: {
    dur: 1.5,
    attack: 0.02,
    release: 0.02,
    at: (p: number) => ({
      bones: {
        // Wrapped to (-π, π] so the finished turn is exactly 0 and the fade-out doesn't spin her back
        hips: [0, wrapAngle(smooth(p / 0.85) * Math.PI * 2), 0],
        leftUpperArm: [0, 0, -0.95],
        rightUpperArm: [0, 0, 0.95],
      },
      expr: { happy: 0.9 },
    }),
  },
};

/** Pointing at the content panel (viewer's right) and glancing at it */
const pointAtPanel = (t: number): Motion => ({
  bones: {
    spine: [0, 0.1, 0],
    leftUpperArm: [0, -0.78, -0.42 + Math.sin(t * 1.3) * 0.03],
    leftLowerArm: [0, -0.18, 0],
    leftHand: [0, 0, 0.12],
    ...curl("left", 1.2),
    neck: [0.02, 0.2, 0.02],
  },
  look: [0.7, -0.1],
});

/** Facing the learner, both hands open in front and moving with the speech, small nods */
const talkWithHands = (t: number): Motion => ({
  bones: {
    leftUpperArm: [0, -0.28 + Math.sin(t * 1.7 + 1) * 0.06, -1.1 + Math.sin(t * 1.7 + 1) * 0.05],
    rightUpperArm: [0, 0.28 + Math.sin(t * 2.2) * 0.07, 1.1 - Math.sin(t * 2.2) * 0.05],
    leftLowerArm: [0, -1.5 + Math.sin(t * 1.7 + 1) * 0.12, 0],
    rightLowerArm: [0, 1.5 + Math.sin(t * 2.2) * 0.14, 0],
    leftHand: [0, 0, -0.1],
    rightHand: [0, 0, 0.1],
    neck: [0.03 + Math.max(0, Math.sin(t * 2.6)) * 0.035, 0, 0.03 * Math.sin(t * 0.7)],
  },
  look: [0, 0],
});

/**
 * How much Sakura points (1) vs talks with her hands (0), by seconds since the explaining pose started:
 * points for the first ~3.5 s of each lesson section, then faces the learner, and points again for ~3 s every 11 s.
 */
function pointWeight(since: number) {
  const fadeOut = 1 - smooth((since - 3.5) / 0.8);
  if (since < 4.3) return fadeOut;
  const c = (since - 4.3) % 11;
  return smooth((c - 7.2) / 0.6) * (1 - smooth((c - 10.2) / 0.6));
}

/**
 * Lesson walkthrough: alternates pointing at the content panel with explaining gestures towards the learner.
 * Returned as weighted parts, each blended over the idle body on its own (bones a part doesn't use stay idle).
 */
export function explainingParts(t: number, since: number): [Motion, number][] {
  const w = pointWeight(since);
  return [
    [pointAtPanel(t), w],
    [talkWithHands(t), 1 - w],
  ];
}

export const POSES: Record<Exclude<Pose, "idle" | "explaining"> | "thinking", (t: number) => Motion> = {
  /** The learner is speaking: lean in, tilt the head, little "うん" nods */
  listening: (t) => ({
    bones: {
      spine: [0.07, 0, 0],
      neck: [0.04 + Math.max(0, Math.sin(t * 3.2)) * 0.06, 0, 0.13],
    },
    expr: { relaxed: 0.3 },
  }),
  /** Waiting for the AI: hand to the chin, eyes up */
  thinking: () => ({
    bones: {
      // tuned on Sakura's VRoid model: hand resting under the chin
      rightUpperArm: [0, 1.4, 0.68],
      rightLowerArm: [0, 2.5, -0.75],
      rightHand: [0.55, 0, -0.25],
      ...curl("right", 0.8, true),
      rightThumbProximal: [0, -0.5, 0.3],
      rightThumbDistal: [0, -0.4, 0],
      neck: [-0.04, 0, 0.13],
    },
    look: [0.2, 0.35],
  }),
};

/** Smooth 0→1→0 envelope for a one-shot gesture */
export function envelope(p: number, attack: number, release: number) {
  const s = (x: number) => x * x * (3 - 2 * x);
  if (p < attack) return s(p / attack);
  if (p > 1 - release) return s(Math.max(0, (1 - p) / release));
  return 1;
}
