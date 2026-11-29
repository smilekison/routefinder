import { NextResponse } from "next/server";
import { findAirlines, type Airline } from "@/features/directory/lib/airline-directory";

const alliances = new Set<Airline["alliance"]>(["Star Alliance", "oneworld", "SkyTeam", "Independent"]);

export function GET(request: Request) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").trim();
  const country = (url.searchParams.get("country") ?? "").trim();
  const allianceParam = (url.searchParams.get("alliance") ?? "").trim();
  const requestedLimit = Number(url.searchParams.get("limit") ?? 50);
  if (query.length > 80 || country.length > 80) {
    return NextResponse.json({ error: "Search filters must be 80 characters or fewer." }, { status: 400 });
  }
  if (allianceParam && allianceParam !== "All" && !alliances.has(allianceParam as Airline["alliance"])) {
    return NextResponse.json({ error: "Unsupported airline alliance filter." }, { status: 400 });
  }
  const limit = Number.isFinite(requestedLimit) ? Math.max(1, Math.min(200, Math.floor(requestedLimit))) : 50;
  const airlines = findAirlines(query, {
    country: country || undefined,
    alliance: (allianceParam || "All") as Airline["alliance"] | "All",
    limit
  });
  return NextResponse.json({ airlines, count: airlines.length, source: "RouteFinder curated reference directory" }, {
    headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" }
  });
}
