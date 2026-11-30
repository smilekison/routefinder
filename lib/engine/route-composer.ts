import type {RouteOption, TicketGroup} from "../types";
import {validateConnection} from "./connections";

function groupsFor(route: RouteOption, offset: number, fallbackId: string): TicketGroup[] {
 const groups = route.ticketGroups?.length
  ? route.ticketGroups
  : [{ id: fallbackId, segmentIndexes: route.segments.map((_, index) => index), bookingId: route.bookingIds?.[0] ?? route.bookingId }];
 return groups.map((group, index) => ({
  ...group,
  id: fallbackId + "-" + (group.id || index),
  segmentIndexes: group.segmentIndexes.map(segmentIndex => segmentIndex + offset)
 }));
}

/** Compose independently priced itineraries without dropping provider caveats or metadata. */
export function composeSelfTransfers(
 first: RouteOption[],
 second: RouteOption[],
 maximum = 40,
 minimumConnectionMinutes = 240
): RouteOption[] {
 const out: RouteOption[] = [];
 for (const a of first) for (const b of second) {
  const last = a.segments.at(-1), next = b.segments[0];
  if (!last || !next || a.currency !== b.currency) continue;
  const connection = validateConnection(last, next, minimumConnectionMinutes, 36 * 60);
  if (!connection.feasible) continue;

  const segments = [...a.segments, ...b.segments];
  const ticketGroups = [...groupsFor(a, 0, "first"), ...groupsFor(b, a.segments.length, "second")];
  const ticketPrice = a.ticketPrice + b.ticketPrice;
  const baggageCost = a.baggageCost + b.baggageCost;
  const transferCost = a.transferCost + b.transferCost;
  const overnightCost = a.overnightCost + b.overnightCost;
  const risk = connection.risk === "HIGH" || a.risk === "HIGH" || b.risk === "HIGH"
   ? "HIGH"
   : connection.risk === "MEDIUM" || a.risk === "MEDIUM" || b.risk === "MEDIUM" ? "MEDIUM" : "LOW";
  const warnings = [...new Set([
   ...a.warnings,
   ...b.warnings,
   "Separate tickets: the next airline may not protect you after a delay.",
   "You may need to collect and re-check baggage, clear immigration and meet transit-entry rules.",
   "Connection buffer: " + Math.floor(connection.gapMinutes / 60) + "h " + (connection.gapMinutes % 60) + "m.",
   ...(connection.gapMinutes > 12 * 60 ? ["Long layover: budget for meals, accommodation and local transport if needed."] : [])
  ])];
  const bookingIds = [...new Set([
   ...(a.bookingIds ?? (a.bookingId ? [a.bookingId] : [])),
   ...(b.bookingIds ?? (b.bookingId ? [b.bookingId] : []))
  ])];
  const observedAt = [a.observedAt, b.observedAt].filter((value): value is string => Boolean(value)).sort().at(-1) ?? null;

  out.push({
   id: "self-" + a.id + "-" + b.id,
   label: segments[0].from + " → " + last.to + " → " + segments.at(-1)!.to,
   segments,
   groundLegs: [...a.groundLegs, ...b.groundLegs],
   ticketPrice,
   baggageCost,
   transferCost,
   overnightCost,
   totalCost: ticketPrice + baggageCost + transferCost + overnightCost,
   currency: a.currency,
   durationMinutes: a.durationMinutes + b.durationMinutes + connection.gapMinutes,
   selfTransfer: true,
   ticketGroups,
   bookingIds,
   stops: (a.stops ?? Math.max(0, a.segments.length - 1)) + (b.stops ?? Math.max(0, b.segments.length - 1)) + 1,
   airlineCodes: [...new Set([...(a.airlineCodes ?? a.segments.map(segment => segment.carrier)), ...(b.airlineCodes ?? b.segments.map(segment => segment.carrier))])],
   tripType: a.tripType === "round_trip" || b.tripType === "round_trip" ? "round_trip" : a.tripType ?? b.tripType ?? "one_way",
   risk,
   warnings,
   sources: [...new Set([...a.sources, ...b.sources])],
   dataQuality: a.dataQuality === "LIVE" && b.dataQuality === "LIVE" ? "LIVE" : "ESTIMATE",
   observedAt
  });
  if (out.length >= maximum) return out;
 }
 return out;
}
