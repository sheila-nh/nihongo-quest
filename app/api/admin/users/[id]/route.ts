import { connection } from "next/server";
import { currentAdminId, forbidden } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { userDetail } from "@/lib/admin";

type Ctx = { params: Promise<{ id: string }> };
const bad = (error: string, status = 400) => Response.json({ error }, { status });

/** Admin: one user's profile, per-pattern progress and conversation list */
export async function GET(_req: Request, ctx: Ctx) {
  await connection();
  const meId = await currentAdminId();
  if (!meId) return forbidden();
  const { id } = await ctx.params;
  const detail = await userDetail(id, meId);
  return detail ? Response.json(detail) : bad("User not found", 404);
}

/** Active admins other than `exceptId` (an admin can never remove the last one) */
const otherActiveAdmins = (exceptId: string) => prisma.user.count({ where: { role: "ADMIN", disabled: false, id: { not: exceptId } } });

/** Admin: change name, role, cohort or deactivate / reactivate */
export async function PATCH(req: Request, ctx: Ctx) {
  await connection();
  const meId = await currentAdminId();
  if (!meId) return forbidden();
  const { id } = await ctx.params;
  const target = await prisma.user.findUnique({ where: { id }, select: { role: true, disabled: true } });
  if (!target) return bad("User not found", 404);
  const body = (await req.json().catch(() => ({}))) as { name?: unknown; role?: unknown; cohort?: unknown; disabled?: unknown };
  const data: { name?: string; role?: "ADMIN" | "LEARNER"; cohort?: string | null; disabled?: boolean } = {};

  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (!name || name.length > 60) return bad("Name must be 1–60 characters.");
    data.name = name;
  }
  if (body.cohort !== undefined) {
    const cohort = body.cohort === null ? "" : String(body.cohort).trim();
    if (cohort.length > 40) return bad("Cohort must be at most 40 characters.");
    data.cohort = cohort || null;
  }
  if (body.role !== undefined) {
    if (body.role !== "ADMIN" && body.role !== "LEARNER") return bad("Role must be ADMIN or LEARNER.");
    if (id === meId && body.role !== "ADMIN") return bad("You can't remove your own admin role.");
    data.role = body.role;
  }
  if (body.disabled !== undefined) {
    if (typeof body.disabled !== "boolean") return bad("disabled must be true or false.");
    if (id === meId && body.disabled) return bad("You can't deactivate your own account.");
    data.disabled = body.disabled;
  }
  const losesAdmin = target.role === "ADMIN" && !target.disabled && (data.role === "LEARNER" || data.disabled === true);
  if (losesAdmin && (await otherActiveAdmins(id)) === 0) return bad("There must be at least one active admin.");

  await prisma.user.update({ where: { id }, data });
  return Response.json({ ok: true });
}

/** Admin: delete a user and all their data (progress, words, conversations, activity). Body: { confirm: <their email> } */
export async function DELETE(req: Request, ctx: Ctx) {
  await connection();
  const meId = await currentAdminId();
  if (!meId) return forbidden();
  const { id } = await ctx.params;
  if (id === meId) return bad("You can't delete your own account.");
  const target = await prisma.user.findUnique({ where: { id }, select: { email: true, role: true, disabled: true } });
  if (!target) return bad("User not found", 404);
  const { confirm } = (await req.json().catch(() => ({}))) as { confirm?: string };
  if (String(confirm ?? "").trim().toLowerCase() !== target.email) return bad("Type the user's email to confirm.");
  if (target.role === "ADMIN" && !target.disabled && (await otherActiveAdmins(id)) === 0) return bad("There must be at least one active admin.");
  await prisma.user.delete({ where: { id } }); // cascades
  return Response.json({ ok: true });
}
