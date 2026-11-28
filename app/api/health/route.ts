import { connection } from "next/server";
import { llmStatus } from "@/lib/llm";

export async function GET() {
  await connection(); // always check at request time, never prerender
  return Response.json(await llmStatus());
}
