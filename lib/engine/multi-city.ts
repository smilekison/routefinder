import type { RouteOption, SearchRequest, TicketGroup } from "@/lib/types";

function ticketGroupsFor(items: RouteOption[]): TicketGroup[] {
 let offset = 0;
 const groups: TicketGroup[] = [];
 items.forEach((item, itemIndex) => {
  const ownGroups = item.ticketGroups?.length
   ? item.ticketGroups
   : [{ id: "leg-" + (itemIndex + 1), segmentIndexes: item.segments.map((_, index) => index), bookingId: item.bookingIds?.[0] ?? item.bookingId }];
  ownGroups.forEach((group, groupIndex) => groups.push({
   ...group,
   id: "leg-" + (itemIndex + 1) + "-" + (group.id || groupIndex),
   label: "Multi-city flight " + (itemIndex + 1),
   segmentIndexes: group.segmentIndexes.map(index => index + offset)
  }));
  offset += item.segments.length;
 });
 return groups;
}
export function composeMultiCityItineraries(legs: RouteOption[][], request: SearchRequest, maximum = 40): RouteOption[] {
 if (legs.length < 2 || legs.some(options => options.length === 0)) return [];
 const limit = Math.max(1, Math.min(100, maximum));
 let combinations: RouteOption[][] = [[]];
 for (const options of legs) {
  const next: RouteOption[][] = [];
  for (const current of combinations) {
   for (const option of options) {
    if (current.some(existing => existing.currency !== option.currency)) continue;
    const previousArrival = current.at(-1)?.segments.at(-1)?.arrival;
    const nextDeparture = option.segments[0]?.departure;
    if (previousArrival && nextDeparture) {
     const previousTime = Date.parse(previousArrival), nextTime = Date.parse(nextDeparture);
     const previousAirport = current.at(-1)?.segments.at(-1)?.to;
     const nextAirport = option.segments[0]?.from;
     const minimumBuffer = previousAirport === nextAirport ? 120 : 240;
     if (!Number.isFinite(previousTime) || !Number.isFinite(nextTime) || nextTime - previousTime < minimumBuffer * 60_000) continue;
    }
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
  const firstDeparture = first?.departure;
  const lastArrival = last?.arrival;
  const elapsed = firstDeparture && lastArrival ? Math.round((Date.parse(lastArrival)-Date.parse(firstDeparture))/60000) : Number.NaN;
  const durationMinutes = Number.isFinite(elapsed) && elapsed >= 0 ? elapsed : items.reduce((sum, item) => sum + item.durationMinutes, 0);
  const itinerary = request.multiCityLegs ?? [];
  const label = itinerary.map(leg => leg.origin + " → " + leg.destination).join(" · ");
  const airportChange = items.some((item,index) => index > 0 && items[index-1].segments.at(-1)?.to !== item.segments[0]?.from);
  return {
   id: "multi-" + index + "-" + items.map(item => item.id).join("-"),
   label: label || (first?.from ?? request.origins[0]) + " → " + (last?.to ?? request.destination),
   segments, groundLegs: items.flatMap(item => item.groundLegs), ticketGroups: ticketGroupsFor(items),
   ticketPrice, baggageCost, transferCost, overnightCost,
   totalCost: ticketPrice + baggageCost + transferCost + overnightCost,
   currency: items[0].currency,
   durationMinutes,
   selfTransfer: true,
   risk: items.some(item => item.risk === "HIGH") ? "HIGH" : "MEDIUM",
   warnings: [...new Set([
    ...items.flatMap(item => item.warnings),
    "Multi-city flights are priced as separate legs. Confirm every booking, baggage allowance and airport transfer independently.",
    "Allow enough time between planned city stays; these legs are not protected connections.",
    ...(airportChange ? ["At least one multi-city leg uses a different airport from the previous arrival. Arrange and price the ground transfer."] : [])
   ])],
   sources: [...new Set(items.flatMap(item => item.sources))],
   dataQuality: items.every(item => item.dataQuality === "LIVE") ? "LIVE" : items.some(item => item.dataQuality === "DEMO") ? "DEMO" : "ESTIMATE",
   observedAt: items.map(item => item.observedAt).filter(Boolean).sort().at(-1),
   bookingIds: [...new Set(items.flatMap(item => item.bookingIds ?? (item.bookingId ? [item.bookingId] : [])))],
   tripType: "multi_city" as const
  };
 });
}
