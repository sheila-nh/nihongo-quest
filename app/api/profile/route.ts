import { connection } from "next/server";
import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { buildProfile } from "@/lib/achievements";
import { isAvatarId, isGender } from "@/lib/avatars";

/** Profile + learning achievements */
export async function GET() {
  await connection();
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const profile = await buildProfile(userId);
  if (!profile) return unauthorized();
  return Response.json(profile);
}

/** Update name, profile icon and/or gender (only the fields sent) */
export async function PUT(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const body = (await req.json().catch(() => ({}))) as { name?: unknown; avatar?: unknown; gender?: unknown };
  const data: { name?: string; avatar?: string | null; gender?: string | null } = {};

  if (body.name !== undefined) {
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 60) : "";
    if (!name) return Response.json({ error: "Name can't be empty" }, { status: 400 });
    data.name = name;
  }
  if (body.avatar !== undefined) {
    if (body.avatar !== null && !isAvatarId(body.avatar)) return Response.json({ error: "Unknown icon" }, { status: 400 });
    data.avatar = body.avatar;
  }
  if (body.gender !== undefined) {
    if (body.gender !== null && !isGender(body.gender)) return Response.json({ error: "Unknown gender" }, { status: 400 });
    data.gender = body.gender;
  }

  const user = await prisma.user.update({ where: { id: userId }, data });
  return Response.json({ name: user.name, avatar: user.avatar, gender: user.gender });
}
