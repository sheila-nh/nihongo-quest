import { connection } from "next/server";
import { currentAdminId, forbidden } from "@/lib/auth";
import { listPatterns, previewDraft, saveDraft, toDraft } from "@/lib/contentAdmin";

/** Admin: every pattern (including hidden ones) in display order */
export async function GET() {
  await connection();
  if (!(await currentAdminId())) return forbidden();
  return Response.json({ patterns: await listPatterns() });
}

/** Admin: create a pattern (saved hidden; publish it when it's ready) */
export async function POST(req: Request) {
  await connection();
  if (!(await currentAdminId())) return forbidden();
  const draft = toDraft(await req.json().catch(() => ({})));
  const check = await previewDraft(draft, true);
  if (check.errors.length) return Response.json({ error: check.errors[0], ...check }, { status: 400 });
  await saveDraft(draft, true);
  return Response.json({ ok: true, slug: draft.slug });
}
