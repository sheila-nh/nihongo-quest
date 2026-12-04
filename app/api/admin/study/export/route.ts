import { connection } from "next/server";
import { currentAdminId, forbidden } from "@/lib/auth";
import { EXPORTS, studyExport, type ExportName } from "@/lib/studyAdmin";
import { dayKey } from "@/lib/activity";

/** Admin: one study table as CSV (participant codes only, no names or emails). ?name=participants|sessions|tests|apir|survey|turns|events */
export async function GET(req: Request) {
  await connection();
  if (!(await currentAdminId())) return forbidden();
  const url = new URL(req.url);
  const name = url.searchParams.get("name") as ExportName;
  if (!EXPORTS.includes(name)) return Response.json({ error: "Unknown export." }, { status: 400 });
  const body = await studyExport(name, url.origin);
  // BOM so Excel opens the UTF-8 (Japanese) text correctly
  return new Response("﻿" + body, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="nihongo-study-${name}-${dayKey()}.csv"` },
  });
}
