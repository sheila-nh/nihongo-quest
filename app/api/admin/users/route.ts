import { connection } from "next/server";
import { currentAdminId, forbidden } from "@/lib/auth";
import { listUsers } from "@/lib/admin";

/** Admin: every user with practice numbers, a summary and the cohort labels in use */
export async function GET() {
  await connection();
  const meId = await currentAdminId();
  if (!meId) return forbidden();
  return Response.json(await listUsers(meId));
}
