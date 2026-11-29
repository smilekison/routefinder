import { NextResponse } from "next/server";
import { ignavGet } from "@/lib/providers/ignav-client";
export const runtime = "nodejs";
export async function GET(request: Request) {
 const url = new URL(request.url), query = url.searchParams.get("q")?.trim() ?? "";
 if (query.length < 2 || query.length > 80) return NextResponse.json({airports:[]});
 const requestedLimit = Number(url.searchParams.get("limit") ?? 8);
 const limit = Number.isFinite(requestedLimit) ? Math.min(20,Math.max(1,Math.floor(requestedLimit))) : 8;
 try {
  const airports = await ignavGet<Array<{code:string;name:string;city:string;country:string}>>("/airports?"+new URLSearchParams({q:query,limit:String(limit)}));
  return NextResponse.json({airports},{headers:{"Cache-Control":"private, max-age=300, stale-while-revalidate=600"}});
 } catch {
  return NextResponse.json({error:"Live airport search is unavailable. Try a common airport code or use the local suggestions."},{status:502});
 }
}
