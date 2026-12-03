/**
 * Sakura's wardrobe (gamification): every badge unlocks one item the learner can claim and dress Sakura in.
 * Client-safe data only. Hairstyles and outfits are VRoid-made model variants: the avatar loads
 * public/models/Sakura_<hair>_<outfit>.vrm (01_01 = basic). Head accessories come from VRoid exports of the base model wearing them (only the accessory part is attached).
 */
export type WardrobeSlot = "background" | "hair" | "outfit" | "hat";
export const SLOTS: { id: WardrobeSlot; label: string; icon: string }[] = [
  { id: "background", label: "Backgrounds", icon: "🏞️" },
  { id: "hair", label: "Hairstyles", icon: "💇‍♀️" },
  { id: "outfit", label: "Outfits", icon: "👚" },
  { id: "hat", label: "Accessories", icon: "🎀" },
];

/** How an item changes Sakura (read by components/avatarLook.ts and the stage background) */
export type ItemLook =
  | { kind: "background"; image: string; placeholder: string }
  | { kind: "hair"; variant: string }
  | { kind: "outfit"; variant: string }
  /** VRoid accessory: taken from a base-model export that wears it (Sakura_01_01_xx.vrm) and attached to the head */
  | { kind: "hat"; source: string; fitToHair: boolean; tall?: boolean };

export type WardrobeItem = { id: string; slot: WardrobeSlot; name: string; jp: string; icon: string; badgeId: string; look: ItemLook };

export const WARDROBE: WardrobeItem[] = [
  // Backgrounds — images in public/img/backgrounds/ (a themed gradient shows if an image is missing)
  { id: "bg-park", slot: "background", name: "Autumn park", jp: "もみじ公園", icon: "🍁", badgeId: "starter-clear",
    look: { kind: "background", image: "/img/backgrounds/park.jpg", placeholder: "linear-gradient(180deg,#ffd9b0 0%,#f2a46b 50%,#a9c98a 100%)" } },
  { id: "bg-cafe", slot: "background", name: "Café", jp: "カフェ", icon: "☕", badgeId: "explorer",
    look: { kind: "background", image: "/img/backgrounds/cafe.jpg", placeholder: "linear-gradient(180deg,#f6e3cf 0%,#e8c9a8 55%,#b98a63 100%)" } },
  { id: "bg-fuji", slot: "background", name: "Mt Fuji", jp: "富士山", icon: "🗻", badgeId: "streak-7",
    look: { kind: "background", image: "/img/backgrounds/fuji.jpg", placeholder: "linear-gradient(180deg,#bfe0f7 0%,#e4f1fc 55%,#f9e9d8 100%)" } },
  // Hairstyles (VRoid variants: Sakura_<hair>_xx.vrm)
  { id: "hair-buns", slot: "hair", name: "Odango buns", jp: "おだんご", icon: "🍡", badgeId: "first-pattern", look: { kind: "hair", variant: "02" } },
  { id: "hair-bob", slot: "hair", name: "Short bob", jp: "ショートボブ", icon: "✂️", badgeId: "phrase-bloom", look: { kind: "hair", variant: "03" } },
  { id: "hair-twintails", slot: "hair", name: "Twin tails", jp: "ツインテール", icon: "🎀", badgeId: "master", look: { kind: "hair", variant: "04" } },
  // Outfits (VRoid variants: Sakura_xx_<outfit>.vrm)
  { id: "outfit-pink", slot: "outfit", name: "Pink cape dress", jp: "ピンクのケープ", icon: "🌸", badgeId: "first-correct", look: { kind: "outfit", variant: "03" } },
  { id: "outfit-qipao", slot: "outfit", name: "Red qipao dress", jp: "チャイナドレス", icon: "🏮", badgeId: "hard-worker", look: { kind: "outfit", variant: "02" } },
  { id: "outfit-yukata", slot: "outfit", name: "Yukata", jp: "ゆかた", icon: "👘", badgeId: "streak-3", look: { kind: "outfit", variant: "04" } },
  // Head accessories (VRoid: Sakura_01_01_<accessory>.vrm; only the accessory part is used)
  { id: "acc-glasses", slot: "hat", name: "Glasses", jp: "めがね", icon: "👓", badgeId: "first-hello", look: { kind: "hat", source: "/models/Sakura_01_01_01.vrm", fitToHair: false } },
  { id: "acc-catears", slot: "hat", name: "Cat ears", jp: "ねこみみ", icon: "🐱", badgeId: "chatterbox", look: { kind: "hat", source: "/models/Sakura_01_01_02.vrm", fitToHair: true } },
  { id: "acc-witchhat", slot: "hat", name: "Witch hat", jp: "まじょのぼうし", icon: "🧙‍♀️", badgeId: "collector", look: { kind: "hat", source: "/models/Sakura_01_01_03.vrm", fitToHair: true, tall: true } },
];

export const itemById = (id: string | null | undefined) => WARDROBE.find((i) => i.id === id) ?? null;

/** What Sakura is wearing (null = the default look) */
export type Equipped = Record<WardrobeSlot, string | null>;
export const NOTHING_EQUIPPED: Equipped = { background: null, hair: null, outfit: null, hat: null };

/** Stored per user (User.wardrobe) */
export type WardrobeState = { claimed: string[]; equipped: Equipped };

export function sanitizeWardrobe(raw: unknown): WardrobeState {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<WardrobeState>;
  const claimed = Array.isArray(r.claimed) ? r.claimed.filter((id) => typeof id === "string" && itemById(id)) : [];
  const equipped = { ...NOTHING_EQUIPPED };
  for (const slot of Object.keys(NOTHING_EQUIPPED) as WardrobeSlot[]) {
    const id = (r.equipped as Partial<Equipped> | undefined)?.[slot];
    const item = itemById(id);
    if (item && item.slot === slot && claimed.includes(item.id)) equipped[slot] = item.id;
  }
  return { claimed: [...new Set(claimed)], equipped };
}

export type WardrobeItemState = WardrobeItem & { state: "locked" | "claimable" | "owned"; badgeTitle: string };
/** Every badge with its state, so the client can pop up the ones that unlock during a session */
export type BadgeStateDTO = { id: string; title: string; jp: string; desc: string; icon: string; unlocked: boolean };
export type WardrobeDTO = { items: WardrobeItemState[]; equipped: Equipped; claimable: number; badges: BadgeStateDTO[] };

/** The VRM to load for an outfit: hair and outfit variants are combined in one VRoid export per pair */
export function modelUrlFor(equipped: Equipped): string {
  const variant = (id: string | null, kind: "hair" | "outfit") => {
    const l = itemById(id)?.look;
    return l && l.kind === kind ? l.variant : "01";
  };
  return `/models/Sakura_${variant(equipped.hair, "hair")}_${variant(equipped.outfit, "outfit")}.vrm`;
}
