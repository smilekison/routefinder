import { describe, expect, it } from "vitest";
import { buildGoogleFlightsUrl } from "../features/results/lib/google-flights-link";
import type { RouteOption } from "../lib/types";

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
    expect(parsed.searchParams.get("q")).toContain("LHR to KTM on 2027-03-01");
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
