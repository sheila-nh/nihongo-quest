import { connection } from "next/server";
import { currentUserId, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";

const clean = (v: unknown, max = 100) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function GET() {
  await connection();
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const words = await prisma.savedWord.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
  return Response.json(words.map(({ word, reading, meaning }) => ({ word, reading, meaning })));
}

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const body = await req.json().catch(() => ({}));
  const word = clean(body.word);
  if (!word) return Response.json({ error: "word is required" }, { status: 400 });
  const data = { reading: clean(body.reading), meaning: clean(body.meaning, 200) };
  await prisma.savedWord.upsert({ where: { userId_word: { userId, word } }, create: { userId, word, ...data }, update: data });
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const word = clean(new URL(req.url).searchParams.get("word"));
  await prisma.savedWord.deleteMany({ where: { userId, word } });
  return Response.json({ ok: true });
}
