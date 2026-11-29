import type { RouteOption } from "@/lib/types";
import { composeSelfTransfers } from "@/lib/engine/route-composer";
import { rankRoutes } from "@/lib/engine/optimizer";

/** Compose a bounded graph of independently priced provider itineraries. */
export function composeRouteGraph(
  edges: RouteOption[],
  origin: string,
  destination: string,
  options: { maxFlightLegs?: number; maxRoutes?: number; minimumConnectionMinutes?: number } = {}
): RouteOption[] {
  const maxFlightLegs = Math.max(2, Math.min(4, options.maxFlightLegs ?? 3));
  const maxRoutes = Math.max(1, Math.min(100, options.maxRoutes ?? 40));
  const maxExplorations = Math.min(10_000, maxRoutes * 50);
  const minimumConnectionMinutes = Math.max(120, Math.min(24 * 60, options.minimumConnectionMinutes ?? 240));
  const outgoing = new Map<string, RouteOption[]>();

  for (const edge of edges) {
    const first = edge.segments[0];
    const last = edge.segments.at(-1);
    if (!first || !last || first.from === last.to || !Number.isFinite(edge.totalCost) || edge.totalCost <= 0) continue;
    const list = outgoing.get(first.from) ?? [];
    list.push(edge);
    outgoing.set(first.from, list);
  }
  for (const list of outgoing.values()) list.sort((a, b) => a.totalCost - b.totalCost || a.durationMinutes - b.durationMinutes);

  const results = new Map<string, RouteOption>();
  let explorations = 0;
  const visit = (current: RouteOption | null, airport: string, visited: Set<string>, depth: number) => {
    if (explorations >= maxExplorations) return;
    if (current && airport === destination) {
      const signature = current.segments.map(segment => [
        segment.from, segment.to, segment.departure, segment.arrival, segment.carrier, segment.flightNumber ?? ""
      ].join(":")).join("|");
      const previous = results.get(signature);
      if (!previous || current.totalCost < previous.totalCost) results.set(signature, current);
      return;
    }
    if (depth >= maxFlightLegs) return;

    for (const edge of outgoing.get(airport) ?? []) {
      if (explorations++ >= maxExplorations) return;
      const last = edge.segments.at(-1);
      if (!last) continue;
      const traversedAirports = edge.segments.map(segment => segment.to);
      if (traversedAirports.some(code => visited.has(code)) || new Set(traversedAirports).size !== traversedAirports.length) continue;
      const combined = current
        ? composeSelfTransfers([current], [edge], 1, minimumConnectionMinutes)[0]
        : edge;
      if (!combined) continue;
      const nextVisited = new Set(visited);
      for (const code of traversedAirports) nextVisited.add(code);
      visit(combined, last.to, nextVisited, depth + 1);
      if (explorations >= maxExplorations) return;
    }
  };

  visit(null, origin, new Set([origin]), 0);
  return rankRoutes([...results.values()]).slice(0, maxRoutes);
}
