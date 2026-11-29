import type { RouteOption } from "@/lib/types";

type SearchLeg = { origin: string; destination: string; date: string };

function dateOnly(value: string): string {
  const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
  return match?.[1] ?? "";
}

function legsFromRoute(route: RouteOption): SearchLeg[] {
  const segments = route.segments;
  if (!segments.length) return [];

  if (route.tripType === "round_trip") {
    if (segments.length < 2) return [];
    let turnaroundIndex = 0;
    let longestLayover = -1;
    for (let index = 0; index < segments.length - 1; index += 1) {
      const arrival = Date.parse(segments[index].arrival);
      const departure = Date.parse(segments[index + 1].departure);
      const layover = Number.isFinite(arrival) && Number.isFinite(departure) ? departure - arrival : -1;
      if (layover > longestLayover) {
        longestLayover = layover;
        turnaroundIndex = index;
      }
    }
    const outbound = segments[0];
    const destination = segments[turnaroundIndex]?.to;
    const returnDate = dateOnly(segments[turnaroundIndex + 1]?.departure ?? "");
    const outboundDate = dateOnly(outbound.departure);
    if (!destination || !outboundDate || !returnDate) return [];
    return [
      { origin: outbound.from, destination, date: outboundDate },
      { origin: destination, destination: outbound.from, date: returnDate }
    ];
  }

  if (route.tripType === "multi_city") {
    const byDate = new Map<string, typeof segments>();
    for (const segment of segments) {
      const date = dateOnly(segment.departure);
      if (!date) continue;
      byDate.set(date, [...(byDate.get(date) ?? []), segment]);
    }
    return [...byDate.entries()].sort(([a], [b]) => a.localeCompare(b)).flatMap(([date, datedSegments]) => {
      const first = datedSegments[0];
      const last = datedSegments[datedSegments.length - 1];
      return first && last ? [{ origin: first.from, destination: last.to, date }] : [];
    });
  }

  const first = segments[0];
  const last = segments[segments.length - 1];
  const date = dateOnly(first.departure);
  return date ? [{ origin: first.from, destination: last.to, date }] : [];
}

/**
 * Builds a free Google Flights comparison URL. This is a search hand-off,
 * not a fare API: Google controls the live results and the customer verifies
 * price, availability and booking terms on the destination site.
 */
export function buildGoogleFlightsUrl(
  route: RouteOption,
  currency = route.currency || "EUR",
  adults = 1
): string | null {
  const legs = legsFromRoute(route);
  if (!legs.length || legs.some(leg => !/^[A-Z]{3}$/.test(leg.origin) || !/^[A-Z]{3}$/.test(leg.destination))) return null;

  const description = legs.map(leg =>
    `flights from ${leg.origin} to ${leg.destination} on ${leg.date}`
  ).join(" and ");
  const query = legs.length > 1 && route.tripType === "round_trip"
    ? `round trip ${description}`
    : legs.length > 1
      ? `multi city ${description}`
      : description;

  const url = new URL("https://www.google.com/travel/flights");
  url.searchParams.set("q", query);
  url.searchParams.set("hl", "en");
  url.searchParams.set("curr", /^[A-Z]{3}$/.test(currency) ? currency : "EUR");
  url.searchParams.set("adults", String(Math.max(1, Math.min(9, Math.floor(adults) || 1))));
  return url.toString();
}
