import { connection } from "next/server";
import bcrypt from "bcryptjs";
import { currentAdminId, forbidden } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tempPassword } from "@/lib/admin";

/**
 * Admin: reset a user's password. Body { password?: string } — without one a temporary password is generated.
 * The new password is returned once so the admin can pass it on; only its hash is stored.
 */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  await connection();
  const meId = await currentAdminId();
  if (!meId) return forbidden();
  const { id } = await ctx.params;
  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  const next = password?.trim() ? password : tempPassword();
  if (next.length < 8) return Response.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  const updated = await prisma.user.updateMany({ where: { id }, data: { password: await bcrypt.hash(next, 10) } });
  if (!updated.count) return Response.json({ error: "User not found" }, { status: 404 });
  return Response.json({ password: next });
}
