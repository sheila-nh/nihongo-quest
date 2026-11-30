import { connection } from "next/server";
import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sanitizeSettings } from "@/lib/settings";
import { sanitizeWardrobe } from "@/lib/wardrobe";
import { AVATAR_ENGINE, perxonaConfig, perxonaPause } from "@/lib/avatarEngine";

export async function GET() {
  await connection();
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return unauthorized();
  // Out of Perxona credits (or paused): no presenter config, so the browser never loads Perxona
  const perxonaPaused = AVATAR_ENGINE === "perxona" ? await perxonaPause() : null;
  return Response.json({
    user: { name: user.name, email: user.email, role: user.role, avatar: user.avatar, gender: user.gender },
    settings: sanitizeSettings(user.settings),
    equipped: sanitizeWardrobe(user.wardrobe).equipped,
    avatarEngine: AVATAR_ENGINE,
    perxona: perxonaPaused ? null : perxonaConfig(),
    perxonaPaused,
  });
}
