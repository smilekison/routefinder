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
 const edges = [...hubResults.flatMap(result => result.firstLegRoutes), ...middleEdges, ...finalResults.flatMap(result => result.routes)];
 const graphRoutes = composeRouteGraph(edges, origin, destination, {
  maxFlightLegs: 3,
  maxRoutes: 30,
  minimumConnectionMinutes: (request.minConnectionHours ?? 4) * 60
 });

