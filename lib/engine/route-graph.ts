import type { RouteOption } from "@/lib/types";
import { composeSelfTransfers } from "@/lib/engine/route-composer";

/**
 * Builds complete itineraries from independently priced flight edges.
 * Each edge is a provider itinerary. A route can contain at most maxFlightLegs
 * provider itineraries, preventing cycles and runaway graph expansion.
 */
export function composeRouteGraph(
 edges: RouteOption[],
 origin: string,
 destination: string,
 options: { maxFlightLegs?: number; maxRoutes?: number; minimumConnectionMinutes?: number } = {}
): RouteOption[] {
 const maxFlightLegs = Math.max(2, Math.min(4, options.maxFlightLegs ?? 3));
 const maxRoutes = Math.max(1, Math.min(100, options.maxRoutes ?? 40));
 const minimumConnectionMinutes = Math.max(120, Math.min(24 * 60, options.minimumConnectionMinutes ?? 240));
 const outgoing = new Map<string, RouteOption[]>();
 for (const edge of edges) {
  const first = edge.segments[0];
  const last = edge.segments.at(-1);
  if (!first || !last || first.from === last.to) continue;
  const list = outgoing.get(first.from) ?? [];
  list.push(edge);
  outgoing.set(first.from, list);
 }
 const results = new Map<string, RouteOption>();
 const visit = (current: RouteOption | null, airport: string, visited: Set<string>, depth: number) => {
  if (results.size >= maxRoutes) return;
  if (current && airport === destination) {
   results.set(current.id, current);
   return;
  }
  if (depth >= maxFlightLegs) return;
  for (const edge of outgoing.get(airport) ?? []) {
   const first = edge.segments[0];
   const last = edge.segments.at(-1);
   if (!first || !last) continue;
   const traversedAirports = edge.segments.map(segment => segment.to);
   if (traversedAirports.some(code => visited.has(code)) || new Set(traversedAirports).size !== traversedAirports.length) continue;
   const combined = current
    ? composeSelfTransfers([current], [edge], 1, minimumConnectionMinutes)[0]
    : edge;
   if (!combined) continue;
   const nextVisited = new Set(visited);
   for (const code of traversedAirports) nextVisited.add(code);
   visit(combined, last.to, nextVisited, depth + 1);
   if (results.size >= maxRoutes) return;
  }
 };
 visit(null, origin, new Set([origin]), 0);
 return [...results.values()];
}
