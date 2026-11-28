import { connection } from "next/server";
import { currentAdminId, forbidden } from "@/lib/auth";
import { vocab } from "@/lib/contentAdmin";

/** Admin: verbs and nouns that drill items can be picked from (data/verbs.ts) */
export async function GET() {
  await connection();
  if (!(await currentAdminId())) return forbidden();
  return Response.json(vocab());
}
