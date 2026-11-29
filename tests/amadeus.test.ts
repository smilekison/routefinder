import { afterEach, describe, expect, it, vi } from "vitest";
import { mapAmadeusOffer, parseIsoDurationMinutes, searchAmadeus } from "../lib/providers/amadeus";
import type { SearchRequest } from "../lib/types";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Amadeus provider mapping", () => {
  it("parses ISO-8601 flight durations including days and seconds", () => {
    expect(parseIsoDurationMinutes("PT2H35M")).toBe(155);
    expect(parseIsoDurationMinutes("P1DT2H")).toBe(1560);
    expect(parseIsoDurationMinutes("PT45S")).toBe(1);
    expect(parseIsoDurationMinutes("invalid")).toBe(0);
  });

  it("maps every itinerary in a return offer and uses actual duration and baggage data", async () => {
    vi.stubEnv("AMADEUS_CLIENT_ID", "test-client");
    vi.stubEnv("AMADEUS_CLIENT_SECRET", "test-secret");
    vi.stubEnv("AMADEUS_BASE_URL", "https://test.api.amadeus.com/");

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ access_token: "test-token", expires_in: 3600 }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        data: [{
          id: "offer-1",
          price: { grandTotal: "420.50", currency: "EUR" },
          itineraries: [
            { duration: "PT5H20M", segments: [
              { id: "1", departure: { iataCode: "KTM", at: "2027-02-01T07:00:00Z" }, arrival: { iataCode: "DEL", at: "2027-02-01T09:00:00Z" }, carrierCode: "AI", number: "216", duration: "PT2H" },
              { id: "2", departure: { iataCode: "DEL", at: "2027-02-01T11:00:00Z" }, arrival: { iataCode: "DOH", at: "2027-02-01T12:20:00Z" }, carrierCode: "QR", number: "579", duration: "PT3H20M" }
            ] },
            { duration: "PT3H15M", segments: [
              { id: "3", departure: { iataCode: "DOH", at: "2027-02-08T08:00:00Z" }, arrival: { iataCode: "PLQ", at: "2027-02-08T11:15:00Z" }, carrierCode: "QR", number: "290", duration: "PT3H15M" }
            ] }
          ],
          travelerPricings: [{ fareDetailsBySegment: [
            { segmentId: "1", includedCheckedBags: { quantity: 1 } },
            { segmentId: "2", includedCheckedBags: { quantity: 1 } },
            { segmentId: "3", includedCheckedBags: { quantity: 0 } }
          ] }]
        }]
      }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const routes = await searchAmadeus({
      origins: ["KTM"], destination: "PLQ", departureDate: "2027-02-01", returnDate: "2027-02-08",
      tripType: "round_trip", adults: 1, checkedBags: 1, carryOnBags: 1, cabinClass: "business", maxStops: 1,
      allowSelfTransfer: false, allowGround: false, currency: "EUR", airlinesInclude: ["AI", "QR"], airlinesExclude: []
    });

    expect(routes).toHaveLength(1);
    expect(routes[0].segments).toHaveLength(3);
    expect(routes[0].durationMinutes).toBe(515);
    expect(routes[0].ticketPrice).toBe(420.5);
    expect(routes[0].totalCost).toBe(420.5);
    expect(routes[0].segments.map(segment => segment.baggageIncluded)).toEqual([true, true, false]);
    expect(routes[0].warnings).toContain("At least one flight does not include the requested checked-bag quantity. Add baggage during booking and confirm its price.");
    expect(routes[0].tripType).toBe("round_trip");
    expect(routes[0].label).toBe("KTM → DOH → PLQ");
    expect(routes[0].stops).toBe(1);
    const searchUrl = new URL(String(fetchMock.mock.calls[1][0]));
    expect(searchUrl.searchParams.get("returnDate")).toBe("2027-02-08");
    expect(searchUrl.searchParams.get("travelClass")).toBe("BUSINESS");
  });

  it("requires every segment carrier to satisfy the included-airline filter", () => {
    const offer = {
      id: "mixed-airlines",
      price: { total: "300", currency: "EUR" },
      itineraries: [{ duration: "PT5H", segments: [
        { id: "1", departure: { iataCode: "KTM", at: "2027-02-01T07:00:00Z" }, arrival: { iataCode: "DEL", at: "2027-02-01T09:00:00Z" }, carrierCode: "AI" },
        { id: "2", departure: { iataCode: "DEL", at: "2027-02-01T11:00:00Z" }, arrival: { iataCode: "PLQ", at: "2027-02-01T14:00:00Z" }, carrierCode: "QR" }
      ] }]
    };
    const request = {
      origins: ["KTM"], destination: "PLQ", departureDate: "2027-02-01",
      adults: 1, checkedBags: 0, cabinClass: "economy", allowSelfTransfer: false,
      allowGround: false, currency: "EUR", airlinesInclude: ["AI"]
    } satisfies Partial<SearchRequest>;
    expect(mapAmadeusOffer(offer, "KTM", request as SearchRequest)).toBeNull();
    expect(mapAmadeusOffer(offer, "KTM", { ...request, airlinesInclude: ["AI", "QR"] } as SearchRequest)).not.toBeNull();
  });

  it("rejects offers that exceed the requested stop limit", () => {
    const route = mapAmadeusOffer({
      id: "too-many-stops",
      price: { total: "100", currency: "EUR" },
      itineraries: [{ duration: "PT8H", segments: [
        { id: "a", departure: { iataCode: "KTM", at: "2027-02-01T01:00:00Z" }, arrival: { iataCode: "DEL", at: "2027-02-01T03:00:00Z" }, carrierCode: "AI" },
        { id: "b", departure: { iataCode: "DEL", at: "2027-02-01T04:00:00Z" }, arrival: { iataCode: "DOH", at: "2027-02-01T06:00:00Z" }, carrierCode: "QR" },
        { id: "c", departure: { iataCode: "DOH", at: "2027-02-01T07:00:00Z" }, arrival: { iataCode: "PLQ", at: "2027-02-01T09:00:00Z" }, carrierCode: "QR" }
      ] }]
    }, "KTM", {
      origins: ["KTM"], destination: "PLQ", departureDate: "2027-02-01",
      adults: 1, checkedBags: 0, cabinClass: "economy", maxStops: 1,
      allowSelfTransfer: false, allowGround: false, currency: "EUR"
    });
    expect(route).toBeNull();
  });

});
