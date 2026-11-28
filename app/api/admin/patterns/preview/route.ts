import { connection } from "next/server";
import { currentAdminId, forbidden } from "@/lib/auth";
import { previewDraft, toDraft } from "@/lib/contentAdmin";

/** Admin: validate a draft and build every drill item, without saving. Body: { draft, isNew } */
export async function POST(req: Request) {
  await connection();
  if (!(await currentAdminId())) return forbidden();
  const body = (await req.json().catch(() => ({}))) as { draft?: unknown; isNew?: boolean };
  return Response.json(await previewDraft(toDraft(body.draft), !!body.isNew));
}
