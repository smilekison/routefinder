import { NextResponse } from "next/server";
import { findAirports, findAirportsByCodes, findNearbyAirports, mergeAirportResults, searchAirportDirectory } from "@/features/search/lib/airport-directory";
import { ignavGet } from "@/lib/providers/ignav-client";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim() ?? "";
  const mode = url.searchParams.get("mode");
  if (mode === "nearby") {
    const code = (url.searchParams.get("code") ?? "").trim().toUpperCase();
    const radius = Number(url.searchParams.get("radiusKm") ?? 250);
    const limit = Number(url.searchParams.get("limit") ?? 5);
    if (!/^[A-Z]{3}$/.test(code) || !Number.isFinite(radius) || !Number.isFinite(limit)) {
      return NextResponse.json({ error: "Provide a valid IATA code and numeric radius and limit." }, { status: 400 });
    }
    const airports = findNearbyAirports(code, radius, limit);
    return NextResponse.json({ origin: code, radiusKm: Math.max(25, Math.min(1000, radius)), airports }, {
      headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" }
    });
  }

  if (mode === "lookup") {
    const codes = (url.searchParams.get("codes") ?? "").split(",").map(code => code.trim().toUpperCase()).filter(Boolean);
    if (codes.length > 50 || codes.some(code => !/^[A-Z]{3}$/.test(code))) {
      return NextResponse.json({ error: "Provide up to 50 valid IATA airport codes." }, { status: 400 });
    }
    const airports = findAirportsByCodes(codes);
    return NextResponse.json({ airports }, { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
  }

  if (mode === "directory") {
    const country = url.searchParams.get("country")?.trim() ?? "";
    const offset = Number(url.searchParams.get("offset") ?? 0);
    const pageLimit = Number(url.searchParams.get("limit") ?? 50);
    if (country.length > 80 || query.length > 80 || !Number.isFinite(offset) || !Number.isFinite(pageLimit)) {
      return NextResponse.json({ error: "Invalid airport directory filters." }, { status: 400 });
    }
    const result = searchAirportDirectory({ query, country, offset, limit: pageLimit });
    return NextResponse.json(result, { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=900" } });
  }

  if (query.length < 2 || query.length > 80) return NextResponse.json({ airports: [], count: 0 });

  const requestedLimit = Number(url.searchParams.get("limit") ?? 8);
  const limit = Number.isFinite(requestedLimit) ? Math.min(20, Math.max(1, Math.floor(requestedLimit))) : 8;
  const local = findAirports(query, limit);
  // Autocomplete is a high-frequency UI interaction. Keep this endpoint local-only
  // unless live suggestions are explicitly enabled on the server.
  if (process.env.ENABLE_LIVE_AIRPORT_AUTOCOMPLETE !== "true") {
    return NextResponse.json({ airports: local, count: local.length, source: "local-directory" }, {
      headers: { "Cache-Control": "public, max-age=900, stale-while-revalidate=3600" }
    });
  }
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
