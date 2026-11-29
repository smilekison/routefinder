import { describe, expect, it } from "vitest";
import { buildGoogleFlightsSearchUrl, buildGoogleFlightsUrl } from "../features/results/lib/google-flights-link";
import type { RouteOption, SearchRequest } from "../lib/types";
import { demoRoutes } from "../lib/providers/demo";

function route(overrides: Partial<RouteOption> = {}): RouteOption {
  return {
    id: "route-1", label: "KTM → LHR", segments: [
      { from: "KTM", to: "DOH", departure: "2027-02-15T08:00:00Z", arrival: "2027-02-15T12:00:00Z", carrier: "QR", durationMinutes: 240, baggageIncluded: null, source: "test" },
      { from: "DOH", to: "LHR", departure: "2027-02-15T14:00:00Z", arrival: "2027-02-15T19:00:00Z", carrier: "QR", durationMinutes: 300, baggageIncluded: null, source: "test" }
    ], groundLegs: [], ticketPrice: 500, baggageCost: 0, transferCost: 0, overnightCost: 0,
    totalCost: 500, currency: "EUR", durationMinutes: 540, selfTransfer: false, risk: "LOW",
    warnings: [], sources: [], dataQuality: "LIVE", ...overrides
  };
}

describe("Google Flights comparison hand-off", () => {
  it("creates a Google Flights search for a one-way itinerary using the overall endpoints", () => {
    const url = buildGoogleFlightsUrl(route());
    expect(url).not.toBeNull();
    const parsed = new URL(url!);
    expect(parsed.origin + parsed.pathname).toBe("https://www.google.com/travel/flights");
    expect(parsed.searchParams.get("q")).toContain("flights from KTM to LHR on 2027-02-15");
    expect(parsed.searchParams.get("curr")).toBe("EUR");
  });

  it("creates a return search with outbound and inbound dates", () => {
    const value = route({ tripType: "round_trip", segments: [
      { from: "KTM", to: "DOH", departure: "2027-02-15T08:00:00Z", arrival: "2027-02-15T12:00:00Z", carrier: "QR", durationMinutes: 240, baggageIncluded: null, source: "test" },
      { from: "DOH", to: "LHR", departure: "2027-02-15T14:00:00Z", arrival: "2027-02-15T19:00:00Z", carrier: "QR", durationMinutes: 300, baggageIncluded: null, source: "test" },
      { from: "LHR", to: "DOH", departure: "2027-03-01T08:00:00Z", arrival: "2027-03-01T12:00:00Z", carrier: "QR", durationMinutes: 240, baggageIncluded: null, source: "test" },
      { from: "DOH", to: "KTM", departure: "2027-03-01T14:00:00Z", arrival: "2027-03-01T19:00:00Z", carrier: "QR", durationMinutes: 300, baggageIncluded: null, source: "test" }
    ] });
    const parsed = new URL(buildGoogleFlightsUrl(value)!);
    expect(parsed.searchParams.get("q")).toContain("KTM to LHR on 2027-02-15");
    expect(parsed.searchParams.get("q")).toContain("returning 2027-03-01");
  });

  it("returns null when an itinerary has no usable flight segments", () => {
    expect(buildGoogleFlightsUrl(route({ segments: [] }))).toBeNull();
  });

  it("limits passenger counts and falls back to a valid currency", () => {
    const parsed = new URL(buildGoogleFlightsUrl(route(), "invalid", 99)!);
    expect(parsed.searchParams.get("curr")).toBe("EUR");
    expect(parsed.searchParams.get("adults")).toBe("9");
  });
});

describe("Google Flights hand-off from search criteria", () => {
  const request = {
    origins: ["KTM"], destination: "LHR", departureDate: "2027-02-15",
    adults: 2, checkedBags: 1, allowSelfTransfer: true, allowGround: false, currency: "EUR"
  };

  it("creates a direct one-way search without requiring a provider", () => {
    const parsed = new URL(buildGoogleFlightsSearchUrl({ ...request, tripType: "one_way" })!);
    expect(parsed.searchParams.get("q")).toContain("Flights from KTM to LHR on 2027-02-15");
    expect(parsed.searchParams.get("q")).toContain("2 adults");
  });

  it("includes the return date for round-trip searches", () => {
    const parsed = new URL(buildGoogleFlightsSearchUrl({ ...request, tripType: "round_trip", returnDate: "2027-03-01" })!);
    expect(parsed.searchParams.get("q")).toContain("returning 2027-03-01");
  });

  it("opens the first multi-city leg and leaves remaining legs for Google Flights UI", () => {
    const parsed = new URL(buildGoogleFlightsSearchUrl({
      ...request, tripType: "multi_city", multiCityLegs: [
        { origin: "KTM", destination: "DOH", departureDate: "2027-02-15" },
        { origin: "DOH", destination: "LHR", departureDate: "2027-02-18" }
      ]
    })!);
    expect(parsed.searchParams.get("q")).toContain("KTM to DOH on 2027-02-15");
    expect(parsed.searchParams.get("q")).not.toContain("DOH to LHR on 2027-02-18");
  });

  it("rejects incomplete multi-city requests", () => {
    expect(buildGoogleFlightsSearchUrl({ ...request, tripType: "multi_city", multiCityLegs: [] })).toBeNull();
  });
});

describe("demo itinerary Google Flights hand-off", () => {
  it("preserves return-trip metadata so the external search uses both dates", () => {
    const request: SearchRequest = {
      origins: ["KTM"], destination: "LHR", departureDate: "2027-02-15", returnDate: "2027-03-01",
      tripType: "round_trip", adults: 1, checkedBags: 0, allowSelfTransfer: false,
      allowGround: false, currency: "EUR"
    };
    const demo = demoRoutes(request)[0];
    expect(demo.tripType).toBe("round_trip");
    const parsed = new URL(buildGoogleFlightsUrl(demo)!);
    expect(parsed.searchParams.get("q")).toContain("returning 2027-03-01");
  });
});
