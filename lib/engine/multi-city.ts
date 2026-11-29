import type { RouteOption, SearchRequest } from "@/lib/types";

export function composeMultiCityItineraries(legs: RouteOption[][], request: SearchRequest, maximum = 40): RouteOption[] {
 if (legs.length < 2 || legs.some(options => options.length === 0)) return [];
 const limit = Math.max(1, Math.min(100, maximum));
 let combinations: RouteOption[][] = [[]];
 for (const options of legs) {
  const next: RouteOption[][] = [];
  for (const current of combinations) {
   for (const option of options) {
    if (current.some(existing => existing.currency !== option.currency)) continue;
    next.push([...current, option]);
    if (next.length >= limit) break;
   }
   if (next.length >= limit) break;
  }
  combinations = next;
  if (!combinations.length) break;
 }
 return combinations.map((items, index) => {
  const segments = items.flatMap(item => item.segments);
  const ticketPrice = items.reduce((sum, item) => sum + item.ticketPrice, 0);
  const baggageCost = items.reduce((sum, item) => sum + item.baggageCost, 0);
  const transferCost = items.reduce((sum, item) => sum + item.transferCost, 0);
  const overnightCost = items.reduce((sum, item) => sum + item.overnightCost, 0);
  const first = segments[0], last = segments.at(-1);
  const itinerary = request.multiCityLegs ?? [];
  const label = itinerary.map(leg => leg.origin + " → " + leg.destination).join(" · ");
  return {
   id: "multi-" + index + "-" + items.map(item => item.id).join("-"),
   label: label || (first?.from ?? request.origins[0]) + " → " + (last?.to ?? request.destination),
   segments, groundLegs: items.flatMap(item => item.groundLegs),
   ticketPrice, baggageCost, transferCost, overnightCost,
   totalCost: ticketPrice + baggageCost + transferCost + overnightCost,
   currency: items[0].currency,
   durationMinutes: items.reduce((sum, item) => sum + item.durationMinutes, 0),
   selfTransfer: true,
   risk: items.some(item => item.risk === "HIGH") ? "HIGH" : items.some(item => item.risk === "MEDIUM") ? "MEDIUM" : "LOW",
   warnings: [...new Set([...items.flatMap(item => item.warnings), "Multi-city flights are priced as separate legs. Confirm every booking, baggage allowance and airport transfer independently.", "Allow enough time between planned city stays; these legs are not protected connections."])],
   sources: [...new Set(items.flatMap(item => item.sources))],
   dataQuality: items.every(item => item.dataQuality === "LIVE") ? "LIVE" : items.some(item => item.dataQuality === "DEMO") ? "DEMO" : "ESTIMATE",
   observedAt: items.map(item => item.observedAt).filter(Boolean).sort().at(-1),
   bookingIds: items.flatMap(item => item.bookingIds ?? (item.bookingId ? [item.bookingId] : [])),
   tripType: "multi_city" as const
  };
 });
}
