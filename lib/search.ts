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
import { getServerSearchProfile } from "@/features/search/lib/search-profile";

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
 const profile = getServerSearchProfile();
 if (!profile.discoverConnections) return 0;
 return Math.max(1, Math.min(49, profile.maxHubs || DEFAULT_MAX_HUBS));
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
type HubOriginSummary = { origin: string; candidates: string[]; searched: string[]; firstLegMatches: string[]; connectedHubs: string[]; failedHubs: string[]; combinations: number; multiHopCombinations: number };
type HubDiscoverySummary = { strategy: string; maxHubsPerOrigin: number; preferredHubs: string[]; origins: HubOriginSummary[] };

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
 const datesToCheck = [...arrivalDates].slice(0, 2);
 const onwardResults = await mapWithConcurrency(datesToCheck, 2, async date => {
  try {
   return { routes: await searchIgnavLeg(hub, request.destination, date, request), failed: false };
  } catch {
   failed = true;
   return { routes: [] as RouteOption[], failed: true };
  }
 });
 const combinations: RouteOption[] = [];
 const finalLegRoutes = onwardResults.flatMap(result => result.routes);
 for (const result of onwardResults) {
  combinations.push(...composeSelfTransfers(firstLeg, result.routes, 12, (request.minConnectionHours ?? 4) * 60));
 }
 return { routes: combinations, firstLegRoutes: firstLeg, finalLegRoutes, outcome: { hub, firstLegCount: firstLeg.length, combinations: combinations.length, failed } };
}

/** Search a small, geographically selected inter-hub edge set, then compose valid three-flight paths. */
async function searchTwoHubPaths(origin: string, destination: string, request: SearchRequest, hubResults: HubSearchResult[], preferences: string[]): Promise<RouteOption[]> {
 const firstHubs = hubResults.filter(result => result.firstLegRoutes.length > 0).slice(0, 3);
 const finalHubs = selectHubCandidates(destination, origin, preferences, 3);
 if (!firstHubs.length || !finalHubs.length) return [];
 const tasks = firstHubs.flatMap(first => finalHubs.filter(final => final !== first.outcome.hub).flatMap(final => {
  const dateCandidates = new Set<string>();
  for (const route of first.firstLegRoutes.slice(0, 3)) {
   const arrivalDate = route.segments.at(-1)?.arrival?.slice(0, 10);
   if (arrivalDate) {
    dateCandidates.add(arrivalDate);
    dateCandidates.add(dateOffset(arrivalDate, 1));
   }
  }
  return [...dateCandidates].slice(0, 2).map(date => ({ firstHub: first.outcome.hub, finalHub: final, date }));
 }));
 const boundedTasks = tasks.slice(0, 8);\n const middleResults = await mapWithConcurrency(boundedTasks, 4, async task => {
  try { return { ...task, routes: await searchIgnavLeg(task.firstHub, task.finalHub, task.date, request) }; }
  catch { return { ...task, routes: [] as RouteOption[] }; }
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
 const finalTasks = [...finalTaskMap.values()].slice(0, 12);\n const finalResults = await mapWithConcurrency(finalTasks, 4, async task => {
  try { return { ...task, routes: await searchIgnavLeg(task.hub, destination, task.date, request) }; }
  catch { return { ...task, routes: [] as RouteOption[] }; }
 });
 const edges = [...hubResults.flatMap(result => result.firstLegRoutes), ...middleEdges, ...finalResults.flatMap(result => result.routes)];
 return composeRouteGraph(edges, origin, destination, {
  maxFlightLegs: 3,
  maxRoutes: 30,
  minimumConnectionMinutes: (request.minConnectionHours ?? 4) * 60
 });
}

async function searchOneDestination(request: SearchRequest, destination: string, discoverMultiHop: boolean, hubLimit: number) {
 const scoped: SearchRequest = { ...request, destination, destinationAirports: undefined };
 const direct = await searchIgnav(scoped);
 let oneHub: RouteOption[] = [];
 let multiHop: RouteOption[] = [];
 let hubDiscovery: HubDiscoverySummary | undefined;
 if (request.allowSelfTransfer && request.tripType !== "round_trip" && hubLimit > 0) {
  const preferences = configuredHubPreferences();
  const candidatesByOrigin = request.origins.map(origin => ({ origin, candidates: selectHubCandidates(origin, destination, preferences, hubLimit) }));
  const hubTasks = candidatesByOrigin.flatMap((item, originIndex) => item.candidates.map(hub => ({ origin: item.origin, originIndex, hub })));
  const searchedTasks = await mapWithConcurrency(hubTasks, 6, async task => ({
   originIndex: task.originIndex,
   result: await searchThroughHub(task.origin, task.hub, scoped)
  }));
  const originResults = await Promise.all(candidatesByOrigin.map(async (item, originIndex) => {
   const outcomes = searchedTasks.filter(task => task.originIndex === originIndex).map(task => task.result);
   const routes = outcomes.flatMap(result => result.routes);
   const graphRoutes = discoverMultiHop && originIndex === 0
    ? await searchTwoHubPaths(item.origin, destination, scoped, outcomes, preferences)
    : [];
   const searched = outcomes.map(result => result.outcome);
   return {
    routes, graphRoutes,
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
 const rankedOptions = options.map(items => rankRoutes(items).slice(0, 12));
 const routes = composeMultiCityItineraries(rankedOptions, request, 40);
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
 const provider = request.demoMode ? "demo" : hasIgnav ? "ignav" : hasAmadeus ? "amadeus" : process.env.ENABLE_DEMO_RESULTS === "true" ? "demo" : "external";
 if (provider === "external") return {
  provider: "external",
  routes: [],
  notice: "Free external-search mode: no live fare provider is configured and no sample prices are shown. Use the Google Flights comparison link to check current fares directly. RouteFinder does not receive or verify those external prices.",
  meta: { externalSearchOnly: true, destinationAirports: request.destinationAirports ?? [request.destination] }
 };
 if (request.tripType === "multi_city") return searchMultiCity(request, provider);
 if (provider === "demo") {
  const destinations = request.destinationAirports?.length ? request.destinationAirports : [request.destination];
  const routes = destinations.flatMap(destination => demoRoutes({ ...request, destination, destinationAirports: undefined }));
  return { provider: "demo", routes: rankRoutes(routes), notice: "Demo mode: these sample itineraries help you explore the product. They are not live fares, availability or bookable offers.", meta: { destinationAirports: destinations } };
 }
 const profile = getServerSearchProfile();
 const destinations = [...new Set(request.destinationAirports?.length ? request.destinationAirports : [request.destination])].slice(0, profile.destinationFanout);
 if (provider === "ignav") {
  const hubLimit = destinations.length > 1 ? Math.min(profile.maxHubs, configuredHubLimit()) : configuredHubLimit();
  const destinationSettled = await mapWithConcurrency(destinations.map((destination, index) => ({ destination, index })), 2, async item => {
   try {
    return { destination: item.destination, result: await searchOneDestination(request, item.destination, profile.discoverMultiHop && item.index === 0, hubLimit) };
   } catch (error) {
    return { destination: item.destination, error: error instanceof Error ? error.message : "Provider search failed" };
   }
  });
  const destinationResults = destinationSettled.flatMap(item => "result" in item ? [item.result] : []);
  const failedDestinations = destinationSettled.filter(item => !("result" in item)).map(item => item.destination);
  if (!destinationResults.length && failedDestinations.length) throw new Error("All destination searches failed. Check provider status and try again.");
  const direct = destinationResults.flatMap(result => result.direct);
  const oneHub = destinationResults.flatMap(result => result.oneHub);
  const multiHop = destinationResults.flatMap(result => result.multiHop);
  const unique = new Map<string, RouteOption>();
  for (const route of [...direct, ...oneHub, ...multiHop]) {
   const signature = route.segments.map(segment => [segment.from, segment.to, segment.departure, segment.arrival, segment.carrier, segment.flightNumber ?? ""].join(":")).join("|") + "|" + route.currency + "|" + route.selfTransfer + "|" + (route.ticketGroups ?? []).map(group => group.segmentIndexes.join(",")).join(";");
   const existing = unique.get(signature);
   if (!existing || route.totalCost < existing.totalCost) unique.set(signature, route);
  }
  const hubDiscovery = destinationResults.flatMap((result, index) => result.hubDiscovery ? [{ destination: destinations[index], ...result.hubDiscovery }] : []);
  return {
   provider: "ignav",
   routes: rankRoutes([...unique.values()]).slice(0, 100),
   notice: (destinations.length > 1
    ? "Country search: live fares are checked across the selected destination airports. Automatic connection discovery is prioritised for the first airport to keep provider requests controlled."
    : "Live provider results with automatic one-hub discovery for all selected departure airports and bounded two-hub exploration for the first selected departure airport. Prices may be cached or change; verify fare, baggage, seller and transit requirements before booking.") + (failedDestinations.length ? " Some destination searches failed: " + failedDestinations.join(", ") + ". Results may be incomplete." : ""),
   meta: { directResults: direct.length, selfTransferResults: oneHub.length, multiHopResults: multiHop.length, destinationAirports: destinations, failedDestinations, hubDiscovery, searchProfile: profile.id, maxHubs: hubLimit }
  };
 }
 const destinationResults = await mapWithConcurrency(destinations, 3, async destination => {
  try { return { destination, routes: await searchAmadeus({ ...request, destination, destinationAirports: undefined }) }; }
  catch { return { destination, routes: [] as RouteOption[], failed: true }; }
 });
 const routes = destinationResults.flatMap(result => result.routes);
 const failedDestinations = destinationResults.filter(result => "failed" in result).map(result => result.destination);
 if (!routes.length && failedDestinations.length === destinations.length) throw new Error("All Amadeus destination searches failed. Check provider status and try again.");
 return {
  provider: "amadeus",
  routes: rankRoutes(routes),
  notice: "Offers from configured Amadeus endpoint. Verify baggage and fare rules." + (failedDestinations.length ? " Some destination searches failed: " + failedDestinations.join(", ") + ". Results may be incomplete." : ""),
  meta: { destinationAirports: destinations, failedDestinations }
 };
}
