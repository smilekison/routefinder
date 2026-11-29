import { describe, expect, it } from "vitest";
import { getOfficialAirlineLinks } from "../features/results/lib/airline-links";

describe("official airline website hand-offs", () => {
  it("resolves unique airline codes to official airline websites", () => {
    const links = getOfficialAirlineLinks({ segments: [
      { from: "KTM", to: "DOH", departure: "2027-02-01T00:00:00Z", arrival: "2027-02-01T04:00:00Z", carrier: "QR", durationMinutes: 240, baggageIncluded: null, source: "test" },
      { from: "DOH", to: "LHR", departure: "2027-02-01T06:00:00Z", arrival: "2027-02-01T12:00:00Z", carrier: "QR", durationMinutes: 360, baggageIncluded: null, source: "test" },
      { from: "LHR", to: "VIE", departure: "2027-02-01T14:00:00Z", arrival: "2027-02-01T16:00:00Z", carrier: "OS", durationMinutes: 120, baggageIncluded: null, source: "test" }
    ] });
    expect(links.map(link => link.iata)).toEqual(["QR", "OS"]);
    expect(links.find(link => link.iata === "QR")?.website).toBe("https://www.qatarairways.com");
  });

  it("does not invent an airline link for unknown carrier labels", () => {
    expect(getOfficialAirlineLinks({ segments: [
      { from: "AAA", to: "BBB", departure: "", arrival: "", carrier: "Unknown Carrier", durationMinutes: 0, baggageIncluded: null, source: "test" }
    ] })).toEqual([]);
  });
});
