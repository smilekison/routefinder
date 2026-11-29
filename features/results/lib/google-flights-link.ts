import type { RouteOption, SearchRequest } from "@/lib/types";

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

  const passengerCount = Math.max(1, Math.min(9, Math.floor(adults) || 1));
  const query = route.tripType === "round_trip" && legs.length === 2
    ? `Flights from ${legs[0].origin} to ${legs[0].destination} on ${legs[0].date} returning ${legs[1].date} ${passengerCount} adults`
    : route.tripType === "multi_city"
      ? `Multi-city flights: ${legs.map(leg => `${leg.origin} to ${leg.destination} on ${leg.date}`).join("; ")} · ${passengerCount} adults`
      : `Flights from ${legs[0].origin} to ${legs[0].destination} on ${legs[0].date} ${passengerCount} adults`;

  const url = new URL("https://www.google.com/travel/flights");
  url.searchParams.set("q", query);
  url.searchParams.set("hl", "en");
  url.searchParams.set("curr", /^[A-Z]{3}$/.test(currency) ? currency : "EUR");
  url.searchParams.set("adults", String(passengerCount));
  return url.toString();
}

/** Build a free Google Flights hand-off directly from the customer's search form. */
export function buildGoogleFlightsSearchUrl(request: SearchRequest): string | null {
  const origin = request.origins[0]?.trim().toUpperCase();
  if (!origin || !/^[A-Z]{3}$/.test(origin)) return null;

  const passengerCount = Math.max(1, Math.min(9, Math.floor(request.adults) || 1));
  let query: string;
  if (request.tripType === "multi_city") {
    const legs = request.multiCityLegs ?? [];
    if (legs.length < 2 || legs.some(leg =>
      !/^[A-Z]{3}$/.test(leg.origin) ||
      !/^[A-Z]{3}$/.test(leg.destination) ||
      !/^\\d{4}-\\d{2}-\\d{2}$/.test(leg.departureDate)
    )) return null;
    query = `Multi-city flights: ${legs.map(leg =>
      `${leg.origin} to ${leg.destination} on ${leg.departureDate}`
    ).join("; ")} · ${passengerCount} adults`;
  } else {
    const destination = request.destination?.trim().toUpperCase();
    if (!destination || !/^[A-Z]{3}$/.test(destination) || !/^\\d{4}-\\d{2}-\\d{2}$/.test(request.departureDate)) return null;
    query = request.tripType === "round_trip" && request.returnDate
      ? `Flights from ${origin} to ${destination} on ${request.departureDate} returning ${request.returnDate} ${passengerCount} adults`
      : `Flights from ${origin} to ${destination} on ${request.departureDate} ${passengerCount} adults`;
  }

  const url = new URL("https://www.google.com/travel/flights");
  url.searchParams.set("q", query);
  url.searchParams.set("hl", "en");
  url.searchParams.set("curr", /^[A-Z]{3}$/.test(request.currency) ? request.currency : "EUR");
  url.searchParams.set("adults", String(passengerCount));
  return url.toString();
}
