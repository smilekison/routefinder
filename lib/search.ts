import { searchSchema } from "./validation/search";
import type { SearchRequest, RouteOption, MultiCityLeg } from "./types";
import { searchAmadeus } from "./providers/amadeus";
import { searchIgnav, searchIgnavLeg } from "./providers/ignav";
import { demoRoutes } from "./providers/demo";
import { rankRoutes } from "./engine/optimizer";
import { composeSelfTransfers } from "./engine/route-composer";
import { composeRouteGraph } from "./engine/route-graph";
import { composeMultiCityItineraries } from "./engine/multi-city";
import { selectHubCandidates } from "./engine/hub-discovery";

const DEFAULT_MAX_HUBS = 30;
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
 return Number.isInteger(parsed) ? Math.max(1, Math.min(49, parsed)) : DEFAULT_MAX_HUBS;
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
type HubSearchResult = { routes: RouteOption[]; firstLegRoutes: RouteOption[]; finalLegRoutes: RouteOption[]; outcome: HubOutcome };
async function searchThroughHub(origin: string, hub: string, request: SearchRequest): Promise<HubSearchResult> {
 let firstLeg: RouteOption[] = [];
 let failed = false;
 try {
  firstLeg = await searchIgnavLeg(origin, hub, request.departureDate, request);
 } catch {
  return { routes: [], firstLegRoutes: [], finalLegRoutes: [], outcome: { hub, firstLegCount: 0, combinations: 0, failed: true } };
 }
 if (!firstLeg.length) return { routes: [], firstLegRoutes: [], finalLegRoutes: [], outcome: { hub, firstLegCount: 0, combinations: 0, failed: false } };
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
 const finalLegRoutes: RouteOption[] = [];
 for (const date of dates) {
  try {
   const onward = await searchIgnavLeg(hub, request.destination, date, request);
   finalLegRoutes.push(...onward);
   combinations.push(...composeSelfTransfers(firstLeg, onward, 12, (request.minConnectionHours ?? 4) * 60));
   if (combinations.length) break;
  } catch {
   failed = true;
  }
 }
 return { routes: combinations, firstLegRoutes: firstLeg, finalLegRoutes, outcome: { hub, firstLegCount: firstLeg.length, combinations: combinations.length, failed } };
}

async function searchTwoHubPaths(origin: string, destination: string, request: SearchRequest, hubResults: HubSearchResult[], preferences: string[]): Promise<RouteOption[]> {
 const firstHubs = hubResults.filter(result => result.firstLegRoutes.length > 0).slice(0, 3);
 const finalHubs = selectHubCandidates(destination, origin, preferences, 3);
 if (!firstHubs.length || !finalHubs.length) return [];
 const tasks = firstHubs.flatMap(first => finalHubs.filter(final => final !== first.outcome.hub).flatMap(final => {
  const dates = [...new Set(first.firstLegRoutes.slice(0, 3).map(route => route.segments.at(-1)?.arrival?.slice(0, 10)).filter((value): value is string => Boolean(value)))].slice(0, 2);
  return dates.map(date => ({ firstHub: first.outcome.hub, finalHub: final, firstLegRoutes: first.firstLegRoutes, date }));
 }));
 const middleResults = await mapWithConcurrency(tasks, 4, async task => {
  try {
   const routes = await searchIgnavLeg(task.firstHub, task.finalHub, task.date, request);
   return { ...task, routes };
  } catch {
   return { ...task, routes: [] as RouteOption[] };
  }
 });
 const middleEdges = middleResults.flatMap(result => result.routes);
 if (!middleEdges.length) return [];
 const finalTaskMap = new Map<string, { hub: string; date: string }>();
 for (const result of middleResults) for (const route of result.routes) {
  const arrival = route.segments.at(-1)?.arrival;
  if (!arrival) continue;
  const day = arrival.slice(0, 10);
  for (const date of [day, dateOffset(day, 1)]) finalTaskMap.set(result.finalHub + "|" + date, { hub: result.finalHub, date });
 }
 const finalTasks = [...finalTaskMap.values()];
 const finalResults = await mapWithConcurrency(finalTasks, 4, async task => {
  try { return { ...task, routes: await searchIgnavLeg(task.hub, destination, task.date, request) }; }
  catch { return { ...task, routes: [] as RouteOption[] }; }
 });
 const finalByKey = new Map(finalResults.map(result => [result.hub + "|" + result.date, result.routes]));
 const edges = [...hubResults.flatMap(result => result.firstLegRoutes), ...middleEdges, ...finalResults.flatMap(result => result.routes)];
 const graphRoutes = composeRouteGraph(edges, origin, destination, {
  maxFlightLegs: 3,
  maxRoutes: 30,
  minimumConnectionMinutes: (request.minConnectionHours ?? 4) * 60
 });
 const exactFinalEdges = middleResults.flatMap(result => result.routes.flatMap(route => {
  const arrival = route.segments.at(-1)?.arrival;
  if (!arrival) return [];
  const day = arrival.slice(0, 10);
  return [day, dateOffset(day, 1)].flatMap(date => finalByKey.get(result.finalHub + "|" + date) ?? []);
 }));
 return [...new Map([...graphRoutes, ...exactFinalEdges].filter(route => route.segments[0]?.from === origin && route.segments.at(-1)?.to === destination).map(route => [route.id, route])).values()];
}

async function searchOneDestination(request: SearchRequest, destination: string, discoverMultiHop: boolean, hubLimit: number) {
 const scoped: SearchRequest = { ...request, destination, destinationAirports: undefined };
 const direct = await searchIgnav(scoped);
 let oneHub: RouteOption[] = [];
 let multiHop: RouteOption[] = [];
 let hubDiscovery: { strategy: string; maxHubsPerOrigin: number; preferredHubs: string[]; origins: Array<{ origin: string; candidates: string[]; searched: string[]; firstLegMatches: string[]; connectedHubs: string[]; failedHubs: string[]; combinations: number }> } | undefined;
 if (request.allowSelfTransfer && request.tripType !== "round_trip") {
  const preferences = configuredHubPreferences();
  const candidatesByOrigin = request.origins.map(origin => ({ origin, candidates: selectHubCandidates(origin, destination, preferences, hubLimit) }));
  const originResults = await Promise.all(candidatesByOrigin.map(async item => {
   const outcomes = await mapWithConcurrency(item.candidates, 6, hub => searchThroughHub(item.origin, hub, scoped));
   const routes = outcomes.flatMap(result => result.routes);
   const searched = outcomes.map(result => result.outcome);
   const graphRoutes = discoverMultiHop ? await searchTwoHubPaths(item.origin, destination, scoped, outcomes, preferences) : [];
   return {
    origin: item.origin, routes, graphRoutes,
    summary: {
     origin: item.origin, candidates: item.candidates, searched: searched.map(result => result.hub),
     firstLegMatches: searched.filter(result => result.firstLegCount > 0).map(result => result.hub),
     connectedHubs: searched.filter(result => result.combinations > 0).map(result => result.hub),
     failedHubs: searched.filter(result => result.failed).map(result => result.hub),
     combinations: routes.length, multiHopCombinations: graphRoutes.length
    }
   };
  }));
  oneHub = originResults.flatMap(item => item.routes);
  multiHop = originResults.flatMap(item => item.graphRoutes);
  hubDiscovery = {
   strategy: discoverMultiHop ? "bounded-multi-hop-geographic-graph" : "automatic-geographic",
   maxHubsPerOrigin: hubLimit,
   preferredHubs: preferences,
   origins: originResults.map(item => item.summary)
  };
 }
 return { direct, oneHub, multiHop, hubDiscovery };
}

async function searchMultiCity(request: SearchRequest, provider: "ignav" | "amadeus" | "demo") {
 const legs = request.multiCityLegs ?? [];
 const options = await mapWithConcurrency(legs, 3, async (leg: MultiCityLeg) => {
  const legRequest: SearchRequest = {
   ...request, origins: [leg.origin], destination: leg.destination, departureDate: leg.departureDate,
   returnDate: undefined, tripType: "one_way", multiCityLegs: undefined, destinationAirports: undefined,
   allowSelfTransfer: false
  };
  if (provider === "ignav") return searchIgnavLeg(leg.origin, leg.destination, leg.departureDate, legRequest);
  if (provider === "amadeus") return searchAmadeus(legRequest);
  return demoRoutes(legRequest);
 });
 const routes = composeMultiCityItineraries(options, request, 40);
 return {
  provider,
  routes: rankRoutes(routes),
  notice: provider === "demo"
   ? "Illustrative multi-city demo only. These are not live fares, availability or bookable offers."
   : "Each multi-city leg is searched and priced independently. Confirm every flight and allow enough time between planned stops.",
  meta: { multiCityLegCount: legs.length, legResults: options.map((items, index) => ({ leg: legs[index], resultCount: items.length })) }
 };
}

export async function runSearch(input: unknown) {
 const request = searchSchema.parse(input) as SearchRequest;
 const hasIgnav = Boolean(process.env.IGNAV_API_KEY);
 const hasAmadeus = Boolean(process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET);
 const provider = request.demoMode ? "demo" : hasIgnav ? "ignav" : hasAmadeus ? "amadeus" : "demo";
 if (request.tripType === "multi_city") return searchMultiCity(request, provider);
 if (request.demoMode || provider === "demo") {
  const destinations = request.destinationAirports?.length ? request.destinationAirports : [request.destination];
  const routes = destinations.flatMap(destination => demoRoutes({ ...request, destination, destinationAirports: undefined }));
  return { provider: "demo", routes: rankRoutes(routes), notice: "Demo mode: these sample itineraries help you explore the product. They are not live fares, availability or bookable offers.", meta: { destinationAirports: destinations } };
 }
 if (provider === "ignav") {
  const destinations = [...new Set(request.destinationAirports?.length ? request.destinationAirports : [request.destination])].slice(0, 8);
  const hubLimit = destinations.length > 1 ? Math.min(12, configuredHubLimit()) : configuredHubLimit();
  const destinationResults = await mapWithConcurrency(destinations.map((destination, index) => ({ destination, index })), 2, item => searchOneDestination(request, item.destination, item.index === 0, hubLimit));
  const direct = destinationResults.flatMap(result => result.direct);
  const oneHub = destinationResults.flatMap(result => result.oneHub);
  const multiHop = destinationResults.flatMap(result => result.multiHop);
  const unique = new Map<string, RouteOption>();
  for (const route of [...direct, ...oneHub, ...multiHop]) unique.set(route.id, route);
  const hubDiscovery = destinationResults.map((result, index) => ({ destination: destinations[index], ...result.hubDiscovery }));
  return {
   provider: "ignav",
   routes: rankRoutes([...unique.values()]).slice(0, 100),
   notice: destinations.length > 1
    ? "Country search: live fares are checked across the selected destination airports. Automatic connection discovery is prioritised for the first airport to keep provider requests controlled."
    : "Live provider results with automatic one-hub and bounded two-hub route discovery. Prices may be cached or change; verify fare, baggage, seller and transit requirements before booking.",
   meta: { directResults: direct.length, selfTransferResults: oneHub.length, multiHopResults: multiHop.length, destinationAirports: destinations, hubDiscovery }
  };
 }
 const destinations = request.destinationAirports?.length ? request.destinationAirports : [request.destination];
 const routes = (await mapWithConcurrency(destinations, 3, destination => searchAmadeus({ ...request, destination, destinationAirports: undefined }))).flat();
 return { provider: "amadeus", routes: rankRoutes(routes), notice: "Offers from configured Amadeus endpoint. Verify baggage and fare rules.", meta: { destinationAirports: destinations } };
}
