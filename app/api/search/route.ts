import { NextResponse } from "next/server";
import { runSearch } from "@/lib/search";
import { readJsonBody, safeApiError } from "@/lib/http/request";
export const runtime = "nodejs";
export async function POST(request: Request) {
 try {
  const input = await readJsonBody(request,20_000);
  const result = await runSearch(input);
  return NextResponse.json(result,{headers:{"Cache-Control":"private, no-store"}});
 } catch (error) {
  const mapped = safeApiError(error,"Flight search failed. Check your search details and provider configuration.");
  return NextResponse.json({error:mapped.error},{status:mapped.status});
 }
}
