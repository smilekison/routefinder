import { describe, expect, it } from "vitest";
import type { RouteOption } from "../lib/types";
import { assessRouteConfidence } from "../features/results/lib/route-confidence";

function makeRoute(overrides: Partial<RouteOption> = {}): RouteOption {
  return {
    id: "route-1", label: "KTM to PLQ", segments: [], groundLegs: [],
    ticketPrice: 300, baggageCost: 0, transferCost: 0, overnightCost: 0,
    totalCost: 300, currency: "EUR", durationMinutes: 600,
    selfTransfer: false, risk: "LOW", warnings: [], sources: [],
    dataQuality: "LIVE", ...overrides
  };
}

describe("explainable route confidence", () => {
  it("gives a clean live single-ticket route full confidence", () => {
    expect(assessRouteConfidence(makeRoute())).toEqual({
      score: 100, label: "Strong", reasons: []
    });
  });

  it("deducts for independent tickets, unknown baggage and elevated risk", () => {
    const result = assessRouteConfidence(makeRoute({
      selfTransfer: true, risk: "MEDIUM",
      segments: [
        { from: "KTM", to: "IST", departure: "2027-02-01T01:00:00Z", arrival: "2027-02-01T06:00:00Z", carrier: "XX", durationMinutes: 300, baggageIncluded: null, source: "test" }
      ]
    }));
    expect(result.score).toBe(72);
    expect(result.reasons).toHaveLength(3);
  });

  it("flags broken airport continuity and impossible connection timing", () => {
    const result = assessRouteConfidence(makeRoute({
      segments: [
        { from: "KTM", to: "IST", departure: "2027-02-01T01:00:00Z", arrival: "2027-02-01T06:00:00Z", carrier: "XX", durationMinutes: 300, baggageIncluded: true, source: "test" },
        { from: "SAW", to: "PLQ", departure: "2027-02-01T05:00:00Z", arrival: "2027-02-01T08:00:00Z", carrier: "YY", durationMinutes: 180, baggageIncluded: true, source: "test" }
      ]
    }));
    expect(result.score).toBe(65);
    expect(result.reasons.some(reason => reason.includes("same airport"))).toBe(true);
    expect(result.reasons.some(reason => reason.includes("depart before"))).toBe(true);
  });

  it("clearly distinguishes illustrative demo routes from live offers", () => {
    const result = assessRouteConfidence(makeRoute({ dataQuality: "DEMO" }));
    expect(result.score).toBe(75);
    expect(result.label).toBe("Review recommended");
    expect(result.reasons[0]).toContain("demo data");
  });

  it("caps deductions and never returns a negative score", () => {
    const segments = Array.from({ length: 12 }, (_, index) => ({
      from: `A${index}`, to: `B${index}`, departure: "invalid", arrival: "invalid",
      carrier: "XX", durationMinutes: 0, baggageIncluded: null, source: "test"
    }));
    const result = assessRouteConfidence(makeRoute({
      risk: "HIGH", selfTransfer: true, dataQuality: "DEMO", segments
    }));
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });
});
