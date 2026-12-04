import { connection } from "next/server";
import type { Prisma } from "@prisma/client";
import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { buildProfile } from "@/lib/achievements";
import { WARDROBE, itemById, sanitizeWardrobe, type WardrobeDTO, type WardrobeSlot, type WardrobeState } from "@/lib/wardrobe";

/** Items with their state for this learner: locked (badge not earned), claimable, or owned */
async function wardrobeFor(userId: string): Promise<{ dto: WardrobeDTO; state: WardrobeState; unlocked: Set<string> } | null> {
  const [user, profile] = await Promise.all([prisma.user.findUnique({ where: { id: userId }, select: { wardrobe: true } }), buildProfile(userId)]);
  if (!user || !profile) return null;
  const state = sanitizeWardrobe(user.wardrobe);
  const badges = new Map(profile.badges.map((b) => [b.id, b]));
  const unlocked = new Set(profile.badges.filter((b) => b.unlocked).map((b) => b.id));
  const items = WARDROBE.map((item) => ({
    ...item,
    badgeTitle: badges.get(item.badgeId)?.title ?? item.badgeId,
    state: state.claimed.includes(item.id) ? ("owned" as const) : unlocked.has(item.badgeId) ? ("claimable" as const) : ("locked" as const),
  }));
  const badgeStates = profile.badges.map(({ id, title, jp, desc, icon, unlocked: u }) => ({ id, title, jp, desc, icon, unlocked: u }));
  return { dto: { items, equipped: state.equipped, claimable: items.filter((i) => i.state === "claimable").length, badges: badgeStates }, state, unlocked };
}

export async function GET() {
  await connection();
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const w = await wardrobeFor(userId);
  return w ? Response.json(w.dto) : unauthorized();
}

/** { action: "claim", itemId, wear? } — claim an unlocked item (and wear it unless wear: false) · { action: "equip", slot, itemId | null } */
export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const body = (await req.json().catch(() => ({}))) as { action?: string; itemId?: string | null; slot?: string; wear?: boolean };
  const w = await wardrobeFor(userId);
  if (!w) return unauthorized();
  const state = w.state;

  if (body.action === "claim") {
    const item = itemById(body.itemId);
    if (!item) return Response.json({ error: "Unknown item" }, { status: 400 });
    if (!w.unlocked.has(item.badgeId)) return Response.json({ error: "Earn the badge first" }, { status: 403 });
    if (!state.claimed.includes(item.id)) state.claimed.push(item.id);
    if (body.wear !== false) state.equipped[item.slot] = item.id; // wear it straight away unless "Save for later"
  } else if (body.action === "equip") {
    const slot = body.slot as WardrobeSlot;
    if (!(slot in state.equipped)) return Response.json({ error: "Unknown slot" }, { status: 400 });
    if (body.itemId === null || body.itemId === undefined) state.equipped[slot] = null;
    else {
      const item = itemById(body.itemId);
      if (!item || item.slot !== slot) return Response.json({ error: "Unknown item" }, { status: 400 });
      if (!state.claimed.includes(item.id)) return Response.json({ error: "Claim it first" }, { status: 403 });
      state.equipped[slot] = item.id;
    }
  } else return Response.json({ error: "Unknown action" }, { status: 400 });

  await prisma.user.update({ where: { id: userId }, data: { wardrobe: state as unknown as Prisma.InputJsonValue } });
  const fresh = await wardrobeFor(userId);
  return Response.json(fresh!.dto);
}
