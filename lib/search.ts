import { searchSchema } from "./validation/search";
import type { SearchRequest, RouteOption } from "./types";
import { searchAmadeus } from "./providers/amadeus";
import { searchIgnav, searchIgnavLeg } from "./providers/ignav";
import { demoRoutes } from "./providers/demo";
import { rankRoutes } from "./engine/optimizer";
import { composeSelfTransfers } from "./engine/route-composer";
import { selectHubCandidates } from "./engine/hub-discovery";

const DEFAULT_MAX_HUBS = 18;
function dateOffset(date: string, days: number) {
 const value = new Date(date + "T12:00:00Z");
 value.setUTCDate(value.getUTCDate() + days);
 return value.toISOString().slice(0, 10);
}
function configuredHubPreferences() {
 return (process.env.ROUTEFINDER_HUBS ?? "").split(",").map(code => code.trim().toUpperCase()).filter(code => /^[A-Z]{3}$/.test(code));
}
function configuredHubLimit() {
 const parsed = Number(process.env.ROUTEFINDER_MAX_HUBS);
 return Number.isInteger(parsed) ? Math.max(1, Math.min(30, parsed)) : DEFAULT_MAX_HUBS;
}
async function mapWithConcurrency<T, R>(items: T[], limit: number, worker: (item: T) => Promise<R>): Promise<R[]> {
 const results = new Array<R>(items.length);
 let cursor = 0;
 await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
  while (cursor < items.length) {
   const index = cursor++;
   results[index] = await worker(items[index]);
  }
 }));
 return results;
}

type HubOutcome = { hub: string; firstLegCount: number; combinations: number; failed: boolean };
async function searchThroughHub(origin: string, hub: string, request: SearchRequest): Promise<{ routes: RouteOption[]; outcome: HubOutcome }> {
 let firstLeg: RouteOption[] = [];
 let failed = false;
 try {
  firstLeg = await searchIgnavLeg(origin, hub, request.departureDate, request);
 } catch {
  return { routes: [], outcome: { hub, firstLegCount: 0, combinations: 0, failed: true } };
 }
 if (!firstLeg.length) return { routes: [], outcome: { hub, firstLegCount: 0, combinations: 0, failed: false } };
 const arrivalDates = new Set<string>();
 for (const route of firstLeg) {
  const arrival = route.segments.at(-1)?.arrival;
  if (!arrival) continue;
  const day = arrival.slice(0, 10);
  arrivalDates.add(day);
  arrivalDates.add(dateOffset(day, 1));
 }
 const dates = [...arrivalDates].slice(0, 2);
 const combinations: RouteOption[] = [];
 for (const date of dates) {
  try {
   const onward = await searchIgnavLeg(hub, request.destination, date, request);
   combinations.push(...composeSelfTransfers(firstLeg, onward, 12, (request.minConnectionHours ?? 4) * 60));
   if (combinations.length) break;
  } catch {
   failed = true;
  }
 }
 return { routes: combinations, outcome: { hub, firstLegCount: firstLeg.length, combinations: combinations.length, failed } };
}

export async function runSearch(input: unknown) {
 const request = searchSchema.parse(input) as SearchRequest;
 if (request.demoMode) return { provider: "demo", routes: rankRoutes(demoRoutes(request)), notice: "Demo mode: these sample itineraries help you explore the product. They are not live fares, availability or bookable offers." };
 if (process.env.IGNAV_API_KEY) {
  const direct = await searchIgnav(request);
  let combinations: RouteOption[] = [];
  let hubDiscovery: {
   strategy: string;
   maxHubsPerOrigin: number;
   preferredHubs: string[];
   origins: Array<{ origin: string; candidates: string[]; searched: string[]; firstLegMatches: string[]; connectedHubs: string[]; failedHubs: string[]; combinations: number }>;
  } | undefined;
  if (request.allowSelfTransfer && request.tripType !== "round_trip") {
   const preferences = configuredHubPreferences();
   const maxHubs = configuredHubLimit();
   const candidatesByOrigin = request.origins.map(origin => ({
    origin,
    candidates: selectHubCandidates(origin, request.destination, preferences, maxHubs)
   }));
   const tasks = candidatesByOrigin.flatMap(item => item.candidates.map(hub => ({ origin: item.origin, hub })));
   const searchedTasks = await mapWithConcurrency(tasks, 6, async task => ({
    origin: task.origin,
    result: await searchThroughHub(task.origin, task.hub, request)
   }));
   const originResults = candidatesByOrigin.map(item => {
    const outcomes = searchedTasks.filter(task => task.origin === item.origin).map(task => task.result);
    const routes = outcomes.flatMap(result => result.routes);
    const searched = outcomes.map(result => result.outcome);
    return {
     origin: item.origin,
     routes,
     summary: {
      origin: item.origin, candidates: item.candidates, searched: searched.map(result => result.hub),
      firstLegMatches: searched.filter(result => result.firstLegCount > 0).map(result => result.hub),
      connectedHubs: searched.filter(result => result.combinations > 0).map(result => result.hub),
      failedHubs: searched.filter(result => result.failed).map(result => result.hub),
      combinations: routes.length
     }
    };
   });
   combinations = originResults.flatMap(item => item.routes);
   hubDiscovery = { strategy: "automatic-geographic", maxHubsPerOrigin: maxHubs, preferredHubs: preferences, origins: originResults.map(item => item.summary) };
  }
  const unique = new Map<string, RouteOption>();
  for (const route of [...direct, ...combinations]) unique.set(route.id, route);
  const hubsSearched = hubDiscovery?.origins.flatMap(item => item.searched) ?? [];
  return {
   provider: "ignav",
   routes: rankRoutes([...unique.values()]).slice(0, 100),
   notice: "Live provider results. Automatic hub discovery checks geographically relevant airports beyond your preferred hub list. Prices may be cached or change; verify fare, baggage, seller and transit requirements before booking.",
   meta: { directResults: direct.length, selfTransferResults: combinations.length, hubsSearched, hubDiscovery }
  };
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
