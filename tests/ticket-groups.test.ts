import { describe, expect, it } from "vitest";
import type { RouteOption, SearchRequest } from "../lib/types";
import { composeSelfTransfers } from "../lib/engine/route-composer";
import { composeMultiCityItineraries } from "../lib/engine/multi-city";

function route(id: string, from: string, to: string, departure: string, arrival: string): RouteOption {
 return {
  id, label: id,
  segments: [{ from, to, departure, arrival, carrier: "XX", flightNumber: id, durationMinutes: 120, baggageIncluded: null, source: "test" }],
  groundLegs: [], ticketPrice: 100, baggageCost: 0, transferCost: 0, overnightCost: 0,
  totalCost: 100, currency: "EUR", durationMinutes: 120, selfTransfer: false, risk: "LOW",
  warnings: [], sources: ["test"], dataQuality: "LIVE"
 };
}

describe("separate ticket boundaries", () => {
 it("keeps the two independently booked provider itineraries distinct", () => {
  const first = route("first", "KTM", "DEL", "2027-02-01T04:00:00Z", "2027-02-01T06:00:00Z");
  const second = route("second", "DEL", "ZRH", "2027-02-01T12:00:00Z", "2027-02-01T15:00:00Z");
  const [combined] = composeSelfTransfers([first], [second]);
  expect(combined.ticketGroups).toEqual([
   { id: "first-first", segmentIndexes: [0], bookingId: undefined },
   { id: "second-second", segmentIndexes: [1], bookingId: undefined }
  ]);
  expect(combined.selfTransfer).toBe(true);
 });

 it("retains multiple ticket groups when another self-transfer is composed", () => {
  const first = route("first", "KTM", "DEL", "2027-02-01T04:00:00Z", "2027-02-01T06:00:00Z");
  const second = route("second", "DEL", "ZRH", "2027-02-01T12:00:00Z", "2027-02-01T15:00:00Z");
  const third = route("third", "ZRH", "CPH", "2027-02-01T21:00:00Z", "2027-02-02T00:00:00Z");
  const [twoTickets] = composeSelfTransfers([first], [second]);
  const [threeTickets] = composeSelfTransfers([twoTickets], [third]);
  expect(threeTickets.ticketGroups?.map(group => group.segmentIndexes)).toEqual([[0], [1], [2]]);
 });

 it("marks each independently priced multi-city leg as its own ticket", () => {
  const first = route("first", "KTM", "DOH", "2027-02-01T04:00:00Z", "2027-02-01T06:00:00Z");
  const second = route("second", "DOH", "PLQ", "2027-02-05T04:00:00Z", "2027-02-05T06:00:00Z");
  const request: SearchRequest = {
   origins: ["KTM"], destination: "PLQ", departureDate: "2027-02-01", tripType: "multi_city",
   multiCityLegs: [{ origin: "KTM", destination: "DOH", departureDate: "2027-02-01" }, { origin: "DOH", destination: "PLQ", departureDate: "2027-02-05" }],
   adults: 1, checkedBags: 1, allowSelfTransfer: true, allowGround: false, currency: "EUR"
  };
  const [combined] = composeMultiCityItineraries([[first], [second]], request);
  expect(combined.ticketGroups?.map(group => group.segmentIndexes)).toEqual([[0], [1]]);
  expect(combined.ticketGroups?.map(group => group.label)).toEqual(["Multi-city flight 1", "Multi-city flight 2"]);
 });
});
