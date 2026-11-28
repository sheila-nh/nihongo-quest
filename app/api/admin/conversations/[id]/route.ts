import { connection } from "next/server";
import { currentAdminId, forbidden } from "@/lib/auth";
import { conversationMessages } from "@/lib/admin";

/** Admin: a conversation's full transcript */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  await connection();
  if (!(await currentAdminId())) return forbidden();
  const { id } = await ctx.params;
  const messages = await conversationMessages(id);
  return messages ? Response.json({ messages }) : Response.json({ error: "Not found" }, { status: 404 });
}
