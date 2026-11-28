import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { DEFAULT_SETTINGS } from "@/lib/settings";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { name?: string; email?: string; password?: string };
  const name = body.name?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";

  if (!name || name.length > 60) return Response.json({ error: "Please enter your name." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "Please enter a valid email." }, { status: 400 });
  if (password.length < 8) return Response.json({ error: "Password must be at least 8 characters." }, { status: 400 });

  if (await prisma.user.findUnique({ where: { email } })) {
    return Response.json({ error: "An account with this email already exists." }, { status: 409 });
  }
  await prisma.user.create({
    data: { name, email, password: await bcrypt.hash(password, 10), settings: DEFAULT_SETTINGS },
  });
  return Response.json({ ok: true }, { status: 201 });
}
