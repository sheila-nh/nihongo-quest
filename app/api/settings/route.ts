import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sanitizeSettings } from "@/lib/settings";

export async function PUT(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const settings = sanitizeSettings(await req.json().catch(() => ({})));
  await prisma.user.update({ where: { id: userId }, data: { settings } });
  return Response.json(settings);
}
