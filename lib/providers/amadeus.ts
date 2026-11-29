import type { RouteOption, SearchRequest, Segment } from "../types";

type AmadeusSegment = {
  id?: string;
  departure?: { iataCode?: string; at?: string };
  arrival?: { iataCode?: string; at?: string };
  carrierCode?: string;
  number?: string;
  duration?: string;
};
type AmadeusItinerary = { duration?: string; segments?: AmadeusSegment[] };
type AmadeusOffer = {
  id?: string;
  price?: { grandTotal?: string; total?: string; currency?: string };
  itineraries?: AmadeusItinerary[];
  travelerPricings?: Array<{ fareDetailsBySegment?: Array<{ segmentId?: string; includedCheckedBags?: { quantity?: number } }> }>;
};
type AmadeusResponse = { data?: AmadeusOffer[] };

let tokenCache: { token: string; expires: number } | null = null;
let tokenPromise: Promise<string> | null = null;

function apiBase() {
  return (process.env.AMADEUS_BASE_URL || "https://test.api.amadeus.com").replace(/\/+$/, "");
}

/** Convert ISO-8601 flight durations (for example PT2H35M) into minutes. */
export function parseIsoDurationMinutes(value?: string): number {
  if (!value) return 0;
  const match = value.match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return 0;
  const days = Number(match[1] || 0);
  const hours = Number(match[2] || 0);
  const minutes = Number(match[3] || 0);
  const seconds = Number(match[4] || 0);
  return days * 1440 + hours * 60 + minutes + Math.ceil(seconds / 60);
}

async function token(): Promise<string> {
  const id = process.env.AMADEUS_CLIENT_ID;
  const secret = process.env.AMADEUS_CLIENT_SECRET;
  if (!id || !secret) throw new Error("Amadeus credentials are not configured");
  if (tokenCache && tokenCache.expires > Date.now() + 60_000) return tokenCache.token;
  if (tokenPromise) return tokenPromise;

  tokenPromise = (async () => {
    const response = await fetch(apiBase() + "/v1/security/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "client_credentials", client_id: id, client_secret: secret }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000)
    });
    if (!response.ok) throw new Error("Amadeus authentication failed (" + response.status + ")");
    const data = await response.json() as { access_token?: string; expires_in?: number };
    if (!data.access_token) throw new Error("Amadeus authentication response did not contain an access token");
    const expiresIn = Number(data.expires_in);
    tokenCache = { token: data.access_token, expires: Date.now() + (Number.isFinite(expiresIn) ? expiresIn : 1800) * 1000 };
    return tokenCache.token;
  })();

  try {
    return await tokenPromise;
  } finally {
    tokenPromise = null;
  }
}

function segmentMinutes(segment: AmadeusSegment): number {
  const explicit = parseIsoDurationMinutes(segment.duration);
  if (explicit > 0) return explicit;
  const departure = Date.parse(segment.departure?.at || "");
  const arrival = Date.parse(segment.arrival?.at || "");
  return Number.isFinite(departure) && Number.isFinite(arrival) && arrival >= departure
    ? Math.round((arrival - departure) / 60_000)
    : 0;
}

export function mapAmadeusOffer(offer: AmadeusOffer, origin: string, request: SearchRequest, index = 0): RouteOption | null {
  const itineraries = offer.itineraries ?? [];
  const rawSegments = itineraries.flatMap(itinerary => itinerary.segments ?? []);
  const price = Number(offer.price?.grandTotal ?? offer.price?.total ?? 0);
  if (!rawSegments.length || !Number.isFinite(price) || price <= 0) return null;

  const baggageBySegment = new Map<string, number>();
  for (const traveller of offer.travelerPricings ?? []) {
    for (const detail of traveller.fareDetailsBySegment ?? []) {
      if (!detail.segmentId || typeof detail.includedCheckedBags?.quantity !== "number") continue;
      const current = baggageBySegment.get(detail.segmentId);
      baggageBySegment.set(detail.segmentId, current === undefined
        ? detail.includedCheckedBags.quantity
        : Math.min(current, detail.includedCheckedBags.quantity));
    }
  }

  const segments: Segment[] = rawSegments.flatMap(segment => {
    const from = segment.departure?.iataCode;
    const to = segment.arrival?.iataCode;
    const departure = segment.departure?.at;
    const arrival = segment.arrival?.at;
    if (!from || !to || !departure || !arrival) return [];
    const includedBags = segment.id ? baggageBySegment.get(segment.id) : undefined;
    return [{
      from, to, departure, arrival,
      carrier: segment.carrierCode || "Unknown",
      flightNumber: segment.number,
      durationMinutes: segmentMinutes(segment),
      baggageIncluded: request.checkedBags === 0 ? true : includedBags === undefined ? null : includedBags >= request.checkedBags,
      source: "Amadeus"
    }];
  });
  if (!segments.length) return null;

  const stopsPerItinerary = itineraries.map(itinerary => Math.max(0, (itinerary.segments?.length ?? 0) - 1));
  const stops = Math.max(0, ...stopsPerItinerary);
  const durationMinutes = itineraries.reduce((sum, itinerary) => {
    const duration = parseIsoDurationMinutes(itinerary.duration);
    return sum + (duration || (itinerary.segments ?? []).reduce((part, segment) => part + segmentMinutes(segment), 0));
  }, 0);
  if (request.maxStops !== undefined && stopsPerItinerary.some(count => count > request.maxStops!)) return null;
  if (request.maxPrice !== undefined && price > request.maxPrice) return null;

  const airlineCodes = [...new Set(segments.map(segment => segment.carrier))];
  if (request.airlinesInclude?.length && airlineCodes.some(code => !request.airlinesInclude?.includes(code))) return null;
  if (request.airlinesExclude?.some(code => airlineCodes.includes(code))) return null;

  const baggageUnknown = request.checkedBags > 0 && segments.some(segment => segment.baggageIncluded === null);
  const baggageInsufficient = request.checkedBags > 0 && segments.some(segment => segment.baggageIncluded === false);
  const warnings = [
    ...(baggageUnknown ? ["Checked-baggage allowance is not supplied for every flight. Verify the allowance and fee before booking."] : []),
    ...(baggageInsufficient ? ["At least one flight does not include the requested checked-bag quantity. Add baggage during booking and confirm its price."] : [])
  ];
  const currency = offer.price?.currency || request.currency;
  const id = offer.id || String(index);
  return {
    id: "ama-" + origin + "-" + id,
    label: request.tripType === "round_trip" && itineraries.length > 1
      ? segments[0].from + " → " + (itineraries[0].segments?.at(-1)?.arrival?.iataCode ?? segments[segments.length - 1].to) + " → " + segments[segments.length - 1].to
      : segments[0].from + " → " + segments[segments.length - 1].to,
    segments,
    groundLegs: [],
    ticketPrice: price,
    baggageCost: 0,
    transferCost: 0,
    overnightCost: 0,
    totalCost: price,
    currency,
    durationMinutes,
    selfTransfer: false,
    ticketGroups: [{ id: "amadeus-" + id, label: "Single booking", segmentIndexes: segments.map((_, segmentIndex) => segmentIndex) }],
    stops,
    risk: "LOW",
    warnings,
    sources: ["Amadeus"],
    dataQuality: "LIVE",
    airlineCodes,
    tripType: request.tripType ?? "one_way"
  };
}

export async function searchAmadeus(request: SearchRequest): Promise<RouteOption[]> {
  const accessToken = await token();
  const settled = await Promise.allSettled(request.origins.map(async origin => {
    const url = new URL(apiBase() + "/v2/shopping/flight-offers");
    const params = new URLSearchParams({
      originLocationCode: origin,
      destinationLocationCode: request.destination,
      departureDate: request.departureDate,
      adults: String(request.adults),
      travelClass: ({ economy: "ECONOMY", premium_economy: "PREMIUM_ECONOMY", business: "BUSINESS", first: "FIRST" } as const)[request.cabinClass ?? "economy"],
      currencyCode: request.currency,
      max: "30",
      nonStop: request.maxStops === 0 ? "true" : "false"
    });
    if (request.tripType === "round_trip" && request.returnDate) params.set("returnDate", request.returnDate);
    if (request.airlinesInclude?.length) params.set("includedAirlineCodes", request.airlinesInclude.join(","));
    if (request.airlinesExclude?.length) params.set("excludedAirlineCodes", request.airlinesExclude.join(","));
    url.search = params.toString();

    const response = await fetch(url, {
      headers: { Authorization: "Bearer " + accessToken },
      cache: "no-store",
      signal: AbortSignal.timeout(25_000)
    });
    if (!response.ok) {
      const error = new Error("Amadeus flight search failed (" + response.status + ")") as Error & { status?: number };
      error.status = response.status;
      throw error;
    }
    const body = await response.json() as AmadeusResponse;
    return (body.data ?? []).map((offer, index) => mapAmadeusOffer(offer, origin, request, index))
      .filter((route): route is RouteOption => Boolean(route));
  }));
  const successful = settled.filter((item): item is PromiseFulfilledResult<RouteOption[]> => item.status === "fulfilled");
  const failed = settled.length - successful.length;
  if (!successful.length && failed) throw (settled.find(item => item.status === "rejected") as PromiseRejectedResult).reason;
  const routes = successful.flatMap(item => item.value);
  if (failed) for (const route of routes) route.warnings.push("One or more selected departure-airport searches failed. Results may be incomplete.");
  return routes;
}
