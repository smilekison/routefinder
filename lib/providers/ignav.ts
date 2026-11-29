import type { RouteOption, SearchRequest } from "../types";

type IgnavSegment = {
  marketing_carrier_code?: string | null;
  flight_number?: string | null;
  operating_carrier_name?: string | null;
  departure_airport: string;
  departure_time_local: string;
  departure_time_utc?: string | null;
  arrival_airport: string;
  arrival_time_local: string;
  arrival_time_utc?: string | null;
  duration_minutes: number;
};

type IgnavItinerary = {
  price: { amount: number; currency: string; status?: "verified" | "unverified" };
  outbound: { carrier?: string; duration_minutes?: number; segments: IgnavSegment[] };
  bags?: { checked?: number; carry_on?: number };
  ignav_id: string;
};

type IgnavResponse = { itineraries?: IgnavItinerary[]; observed_at?: string | null };

async function searchOrigin(origin: string, req: SearchRequest, apiKey: string) {
  const response = await fetch("https://ignav.com/api/fares/one-way", {
    method: "POST",
    headers: {
      "X-Api-Key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      origin,
      destination: req.destination,
      departure_date: req.departureDate,
      adults: req.adults,
      // The API accepts a party total and currently prices at most one checked bag per seated traveller.
      checked_bags: Math.min(req.checkedBags, 1) * req.adults,
      cabin_class: "economy",
      market: process.env.IGNAV_MARKET || ({ EUR: "LT", GBP: "GB", USD: "US" }[req.currency] || "LT"),
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error("Ignav search failed for " + origin + " (" + response.status + ")" + (detail ? ": " + detail.slice(0, 240) : ""));
  }

  return (await response.json()) as IgnavResponse;
}

export async function searchIgnav(req: SearchRequest): Promise<RouteOption[]> {
  const apiKey = process.env.IGNAV_API_KEY;
  if (!apiKey) throw new Error("IGNAV_API_KEY is not configured");

  const responses = await Promise.all(req.origins.map((origin) => searchOrigin(origin, req, apiKey)));
  return responses.flatMap((response, originIndex) => {
    const origin = req.origins[originIndex];
    return (response.itineraries ?? []).flatMap((itinerary, itineraryIndex) => {
      const segments = itinerary.outbound?.segments ?? [];
      // Ignore placeholder booking-link results that contain no actual flight segments or fare.
      if (!segments.length || !Number.isFinite(itinerary.price?.amount) || itinerary.price.amount <= 0) return [];

      const checkedAllowance = itinerary.bags?.checked;
      const missingBagsPerAdult = req.checkedBags === 0
        ? 0
        : typeof checkedAllowance === "number"
          ? Math.max(0, req.checkedBags - checkedAllowance)
          : req.checkedBags;
      const baggageCost = missingBagsPerAdult * req.adults * 45;

      const mappedSegments = segments.map((segment) => ({
        from: segment.departure_airport,
        to: segment.arrival_airport,
        departure: segment.departure_time_utc || segment.departure_time_local,
        arrival: segment.arrival_time_utc || segment.arrival_time_local,
        carrier: segment.marketing_carrier_code || segment.operating_carrier_name || itinerary.outbound.carrier || "Unknown carrier",
        flightNumber: segment.flight_number || undefined,
        durationMinutes: segment.duration_minutes || 0,
        baggageIncluded: req.checkedBags === 0
          ? true
          : typeof checkedAllowance === "number"
            ? checkedAllowance >= req.checkedBags
            : null,
        source: "Ignav flight fares",
      }));

      const verified = itinerary.price.status === "verified";
      const price = Number(itinerary.price.amount);
      const warnings = [
        "Confirm the final fare and availability with the airline or booking provider before purchase.",
      ];
      if (req.checkedBags > 0 && (typeof checkedAllowance !== "number" || checkedAllowance < req.checkedBags)) {
        warnings.push("A provisional baggage estimate of 45 currency units per missing bag per adult is included. Confirm the actual baggage allowance and fee at checkout.");
      }
      if (req.checkedBags > 1) {
        warnings.push("The provider request can price at most one checked bag per seated traveller. Additional bags are only provisionally estimated.");
      }
      if (!verified) warnings.push("The provider marks this fare as unverified; treat it as an estimate, not a confirmed quote.");

      return [{
        id: "ignav-" + origin + "-" + (itinerary.ignav_id || itineraryIndex),
        label: origin + " → " + req.destination + " · " + (itinerary.outbound.carrier || "Flight"),
        segments: mappedSegments,
        groundLegs: [],
        ticketPrice: price,
        baggageCost,
        transferCost: 0,
        overnightCost: 0,
        totalCost: price + baggageCost,
        currency: itinerary.price.currency || req.currency,
        durationMinutes: itinerary.outbound.duration_minutes || mappedSegments.reduce((sum, segment) => sum + segment.durationMinutes, 0),
        selfTransfer: false,
        risk: "LOW" as const,
        warnings,
        sources: ["Ignav"],
        dataQuality: verified ? "LIVE" as const : "ESTIMATE" as const,
      }];
    });
  });
}
