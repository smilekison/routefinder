import { NextResponse } from "next/server";
import { findAirports, mergeAirportResults } from "@/features/search/lib/airport-directory";
import { ignavGet } from "@/lib/providers/ignav-client";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim() ?? "";
  if (query.length < 2 || query.length > 80) return NextResponse.json({ airports: [], count: 0 });

  const requestedLimit = Number(url.searchParams.get("limit") ?? 8);
  const limit = Number.isFinite(requestedLimit) ? Math.min(20, Math.max(1, Math.floor(requestedLimit))) : 8;
  const local = findAirports(query, limit);
  try {
    const remote = await ignavGet<Array<{code:string;name:string;city:string;country:string}>>(
      "/airports?" + new URLSearchParams({ q: query, limit: String(limit) })
    );
    const airports = mergeAirportResults(local, remote, limit);
    return NextResponse.json({ airports, count: airports.length, source: "live-and-local" }, {
      headers: { "Cache-Control": "private, max-age=300, stale-while-revalidate=600" }
    });
  } catch {
    return NextResponse.json({ airports: local, count: local.length, source: "local-directory", notice: "Live airport search is unavailable; showing locally bundled airport references." }, {
      headers: { "Cache-Control": "private, max-age=300, stale-while-revalidate=600" }
    });
  }
}
