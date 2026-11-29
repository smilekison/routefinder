import { searchSchema } from "./validation/search";
import type { SearchRequest, RouteOption } from "./types";
import { searchAmadeus } from "./providers/amadeus";
import { searchIgnav, searchIgnavLeg } from "./providers/ignav";
import { demoRoutes } from "./providers/demo";
import { rankRoutes } from "./engine/optimizer";
import { composeSelfTransfers } from "./engine/route-composer";
const HUBS = (process.env.ROUTEFINDER_HUBS || "IST,DOH,DXB").split(",").map(x => x.trim().toUpperCase()).filter(x => /^[A-Z]{3}$/.test(x)).slice(0, 6);
function dateOffset(date: string, days: number) { const value = new Date(date + "T12:00:00Z"); value.setUTCDate(value.getUTCDate() + days); return value.toISOString().slice(0, 10); }
export async function runSearch(input: unknown) {
 const request = searchSchema.parse(input) as SearchRequest;
 if (request.demoMode) return { provider: "demo", routes: rankRoutes(demoRoutes(request)), notice: "Demo mode: these sample itineraries help you explore the product. They are not live fares, availability or bookable offers." };
 if (process.env.IGNAV_API_KEY) {
  const direct = await searchIgnav(request);
  let combinations: RouteOption[] = [];
  if (request.allowSelfTransfer && request.tripType !== "round_trip") {
   const perOrigin = await Promise.all(request.origins.map(async origin => {
    const hubResults = await Promise.all(HUBS.filter(hub => hub !== origin && hub !== request.destination).map(async hub => {
     try {
      const firstLeg = await searchIgnavLeg(origin, hub, request.departureDate, request);
      const dates = new Set<string>();
      for (const route of firstLeg) { const arrival = route.segments.at(-1)?.arrival; if (arrival) { const day = arrival.slice(0, 10); dates.add(day); dates.add(dateOffset(day, 1)); } }
      const onwardResults = await Promise.all([...dates].slice(0, 2).map(date => searchIgnavLeg(hub, request.destination, date, request)));
      return composeSelfTransfers(firstLeg, onwardResults.flat(), 12, (request.minConnectionHours ?? 4) * 60);
     } catch { return []; }
    }));
    return hubResults.flat();
   }));
   combinations = perOrigin.flat();
  }
  const unique = new Map<string, RouteOption>();
  for (const route of [...direct, ...combinations]) unique.set(route.id, route);
  return { provider: "ignav", routes: rankRoutes([...unique.values()]).slice(0, 100), notice: "Live provider results. Prices may be cached or change; verify fare, baggage, seller and transit requirements before booking.", meta: { directResults: direct.length, selfTransferResults: combinations.length, hubsSearched: request.allowSelfTransfer && request.tripType !== "round_trip" ? HUBS : [] } };
 }
 if (process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET) {
  const routes = await searchAmadeus(request);
  return { provider: "amadeus", routes: rankRoutes(routes), notice: "Offers from configured Amadeus endpoint. Verify baggage and fare rules." };
 }
 if (process.env.ENABLE_DEMO_RESULTS !== "false") {
  return { provider: "demo", routes: rankRoutes(demoRoutes(request)), notice: "Demo mode: these sample itineraries help you explore the product. They are not live fares, availability or bookable offers." };
 }
 throw new Error("No flight provider configured. Add IGNAV_API_KEY or set ENABLE_DEMO_RESULTS=true.");
}
