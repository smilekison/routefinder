import { describe, expect, it } from "vitest";
import { isAirportCode, normaliseAirportCode, parseAirportCodes } from "../features/shared/utils/airports";
import { addDays, isValidDateInput } from "../features/shared/utils/dates";
import { formatMoney } from "../features/shared/utils/currency";
import { normaliseSearchRequest } from "../features/search/lib/normalise-search";
import { routesToCsv } from "../features/results/lib/export-csv";
import type { RouteOption, SearchRequest } from "../lib/types";
import { validateDateWindow } from "../features/calendar/lib/date-window";
import { mergeFareDateResponses } from "../features/calendar/lib/merge-fare-dates";
import { findCommonAirports } from "../features/search/lib/common-airports";
import { getRouteInsights } from "../features/results/lib/route-insights";
import { demoRoutes } from "../lib/providers/demo";
import { AIRPORT_COUNTRIES, AIRPORT_DIRECTORY, formatAirport, findAirports, findAirportsByCountry } from "../features/search/lib/airport-directory";
import { composeMultiCityItineraries } from "../lib/engine/multi-city";
describe("first-run demo itineraries", () => {
 const base:SearchRequest = {origins:["KTM"],destination:"PLQ",departureDate:"2027-02-01",tripType:"one_way",adults:1,checkedBags:1,allowSelfTransfer:true,allowGround:false,currency:"EUR"};
 it("creates sample one-way journeys", () => { const routes = demoRoutes(base); expect(routes.length).toBeGreaterThan(0); expect(routes.every(route=>route.dataQuality==="DEMO")).toBe(true); expect(routes[0].segments[0].from).toBe("KTM"); });
 it("creates outbound and return flight segments for return searches", () => { const routes = demoRoutes({...base,tripType:"round_trip",returnDate:"2027-02-08"}); expect(routes[0].segments.length).toBeGreaterThan(2); expect(routes[0].segments.at(-1)?.to).toBe("KTM"); expect(routes[0].ticketPrice).toBeGreaterThan(demoRoutes(base)[0].ticketPrice); });
});

describe("flexible date fare merging", () => {
 it("shows a one-way price for every departure date and merges optional return totals", () => {
  const dates = mergeFareDateResponses(
   {dates:[
    {departure_date:"2027-01-02",price:{amount:120,currency:"EUR",status:"verified"}},
    {departure_date:"2027-01-01",price:{amount:90,currency:"EUR"}}
   ]},
   {dates:[
    {departure_date:"2027-01-01",return_date:"2027-01-08",price:{amount:210,currency:"EUR"}},
    {departure_date:"2027-01-02",return_date:"2027-01-09",price:{amount:250,currency:"EUR"}}
   ]}
  );
  expect(dates.map(date=>date.departure_date)).toEqual(["2027-01-01","2027-01-02"]);
  expect(dates[0].one_way_price?.amount).toBe(90);
  expect(dates[0].return_price?.amount).toBe(210);
  expect(dates[0].return_date).toBe("2027-01-08");
  expect(dates[1].one_way_price?.amount).toBe(120);
  expect(dates[1].return_price?.amount).toBe(250);
 });
 it("keeps one-way prices available when no return search was requested", () => {
  const dates = mergeFareDateResponses({dates:[{departure_date:"2027-01-01",price:{amount:99,currency:"EUR"}}]});
  expect(dates).toHaveLength(1);
  expect(dates[0].one_way_price?.amount).toBe(99);
  expect(dates[0].return_price).toBeUndefined();
 });
 it("does not drop one-way dates if the return provider omits a departure date", () => {
  const dates = mergeFareDateResponses(
   {dates:[{departure_date:"2027-01-01",price:{amount:99,currency:"EUR"}}]},
   {dates:[{departure_date:"2027-01-02",return_date:"2027-01-09",price:{amount:199,currency:"EUR"}}]}
  );
  expect(dates).toHaveLength(2);
  expect(dates[0].one_way_price?.amount).toBe(99);
  expect(dates[1].return_price?.amount).toBe(199);
 });
});

describe("flexible date-window validation", () => {
 it("accepts a valid 31-day window", () => expect(validateDateWindow("2027-01-01","2027-01-31","2026-12-01")).toEqual({valid:true,days:31}));
 it("rejects windows longer than 31 days", () => expect(validateDateWindow("2027-01-01","2027-02-01","2026-12-01").valid).toBe(false));
 it("rejects impossible dates", () => expect(validateDateWindow("2027-02-31","2027-03-01","2026-12-01").valid).toBe(false));
 it("rejects past dates", () => expect(validateDateWindow("2026-01-01","2026-01-03","2026-11-29").valid).toBe(false));
});

describe("route insights", () => {
 it("returns the cheapest route and distinct fastest and safest choices", () => {
  const make = (id:string,price:number,duration:number,risk:"LOW"|"MEDIUM"|"HIGH"):RouteOption => ({id,label:id,segments:[],groundLegs:[],ticketPrice:price,baggageCost:0,transferCost:0,overnightCost:0,totalCost:price,currency:"EUR",durationMinutes:duration,selfTransfer:false,risk,warnings:[],sources:[],dataQuality:"DEMO"});
  const results = getRouteInsights([make("cheap",100,900,"HIGH"),make("fast",150,300,"MEDIUM"),make("safe",200,500,"LOW")]);
  expect(results.map(item=>item.route.id)).toEqual(["cheap","fast","safe"]);
 });
});
describe("offline airport catalogue", () => {
 it("finds common airports by city and code", () => { expect(findCommonAirports("Kathmandu")[0]?.code).toBe("KTM"); expect(findCommonAirports("PLQ")[0]?.city).toBe("Klaipėda"); expect(findCommonAirports("Klaipeda")[0]?.code).toBe("PLQ"); });
 it("returns no suggestions for an empty query", () => expect(findCommonAirports("")).toEqual([]));
});
describe("shared airport utilities", () => {
 it("normalises IATA codes", () => expect(normaliseAirportCode(" ktm ")).toBe("KTM"));
 it("validates three-letter codes", () => { expect(isAirportCode("KTM")).toBe(true); expect(isAirportCode("KATMANDU")).toBe(false); });
 it("deduplicates and rejects invalid airport tokens", () => expect(parseAirportCodes("ktm, PKR;invalid KTM")).toEqual(["KTM","PKR"]));
});
describe("date utilities", () => {
 it("adds days across a month boundary", () => expect(addDays("2027-01-30", 3)).toBe("2027-02-02"));
 it("handles leap day", () => expect(addDays("2028-02-28", 1)).toBe("2028-02-29"));
 it("validates date input shape and values", () => { expect(isValidDateInput("2027-02-01")).toBe(true); expect(isValidDateInput("not-a-date")).toBe(false); expect(isValidDateInput("2027-02-31")).toBe(false); });
});
describe("currency formatting", () => {
 it("formats a supported currency", () => expect(formatMoney(1250,"EUR")).toContain("1,250"));
 it("falls back safely for an invalid currency", () => expect(formatMoney(1250,"XYZ")).toContain("XYZ"));
});
describe("search request normalisation", () => {
 it("normalises airport and airline codes", () => {
  const request: SearchRequest = { origins: ["ktm"," PKR "], destination: "plq", departureDate: "2027-01-27", tripType: "one_way", adults: 1, checkedBags: 1, allowSelfTransfer: true, allowGround: false, currency: "EUR", airlinesInclude: [" tk ","qr"], airlinesExclude: [" w6 "] };
  const result = normaliseSearchRequest(request);
  expect(result.origins).toEqual(["KTM","PKR"]); expect(result.destination).toBe("PLQ"); expect(result.airlinesInclude).toEqual(["TK","QR"]); expect(result.airlinesExclude).toEqual(["W6"]);
 });
});
describe("CSV export", () => {
 it("escapes quotes and emits a header row", () => {
  const route = { id:"r1", label:'KTM → PLQ "via hub"', segments:[], groundLegs:[], ticketPrice:100, baggageCost:0, transferCost:0, overnightCost:0, totalCost:100, currency:"EUR", durationMinutes:500, selfTransfer:false, risk:"LOW" as const, warnings:[], sources:[], dataQuality:"DEMO" as const } as RouteOption;
  const csv = routesToCsv([route]);
  expect(csv.startsWith('"Route","Total price"')).toBe(true);
  expect(csv).toContain('""via hub""');
 });
});

import { getChecklistProgress, getChecklistSummary, checklistItems } from "../features/checklist/lib/checklist";

describe("travel readiness checklist", () => {
 it("defines stable unique checklist identifiers", () => {
  const ids = checklistItems.map(item => item.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.length).toBeGreaterThanOrEqual(10);
 });
 it("summarises completed preparation items", () => {
  const summary = getChecklistSummary({ passport: true, baggage: true });
  expect(summary.completed).toBe(2);
  expect(summary.total).toBe(checklistItems.length);
  expect(summary.percentage).toBe(Math.round(200 / checklistItems.length));
 });
 it("ignores unknown and malformed stored values", () => {
  expect(getChecklistProgress(JSON.stringify({ passport: true, unknown: true, baggage: "yes" }))).toEqual({ passport: true });
  expect(getChecklistProgress("not-json")).toEqual({});
  expect(getChecklistProgress(null)).toEqual({});
 });
});

import { assessConnection } from "../features/connections/lib/assess-connection";

describe("connection planner assessment", () => {
 const base = { arrivalAirport: "IST", departureAirport: "IST", arrivalTime: "2027-02-01T10:00:00Z", departureTime: "2027-02-01T16:00:00Z", minimumBufferHours: 4 };
 it("accepts a same-airport connection meeting the selected buffer", () => expect(assessConnection(base).status).toBe("comfortable"));
 it("flags a connection below the selected buffer", () => expect(assessConnection({ ...base, departureTime: "2027-02-01T12:00:00Z" }).status).toBe("too_short"));
 it("flags an airport change even when the time window is long", () => expect(assessConnection({ ...base, departureAirport: "SAW" }).status).toBe("airport_change"));
 it("flags a layover longer than 36 hours", () => expect(assessConnection({ ...base, departureTime: "2027-02-03T00:01:00Z" }).status).toBe("long_layover"));
 it("rejects departure before arrival", () => expect(assessConnection({ ...base, departureTime: "2027-02-01T09:00:00Z" }).status).toBe("invalid"));
});

import { normaliseBudgetLines, summariseBudget } from "../features/budget/lib/budget";

describe("trip budget calculations", () => {
 it("calculates shared and per-person expenses for a group", () => {
  const lines = [
   { id: "hotel", label: "Hotel", category: "accommodation" as const, amount: 300, currency: "EUR", perPerson: false },
   { id: "food", label: "Food", category: "food" as const, amount: 50, currency: "EUR", perPerson: true }
  ];
  const summary = summariseBudget(lines, 2, 400, 1000);
  expect(summary.total).toBe(800);
  expect(summary.perPerson).toBe(400);
  expect(summary.remaining).toBe(200);
  expect(summary.overBudget).toBe(false);
 });
});
 it("flags an exceeded budget and clamps invalid traveller counts", () => {
  const summary = summariseBudget([], 0, 1200, 1000);
  expect(summary.total).toBe(1200);
  expect(summary.perPerson).toBe(1200);
  expect(summary.overBudget).toBe(true);
 });
 it("drops malformed, unsupported and negative stored expenses", () => {
  expect(normaliseBudgetLines([
   { id: "ok", label: "Hotel", category: "accommodation", amount: 100, currency: "EUR", perPerson: false },
   { id: "bad", label: "Bad", category: "other", amount: -5, currency: "EUR", perPerson: false },
   { id: "fx", label: "FX", category: "other", amount: 20, currency: "NPR", perPerson: false },
   null
  ])).toHaveLength(1);
 });
 it("bounds unusually large expense values and non-finite flight costs", () => {
  const lines = normaliseBudgetLines([{ id: "huge", label: "Huge", category: "other", amount: 1000001, currency: "EUR", perPerson: false }]);
  expect(lines).toHaveLength(0);
  const summary = summariseBudget([], 1, Number.POSITIVE_INFINITY, 500);
  expect(summary.total).toBe(0);
  expect(summary.overBudget).toBe(false);
 });

import { normaliseAlertRules } from "../features/alerts/lib/alert-rules";

describe("fare target rule normalisation", () => {
 it("migrates valid legacy targets and normalises their values", () => {
  const rules = normaliseAlertRules([{ origin: "ktm", destination: "plq", target: 250, currency: "EUR" }]);
  expect(rules).toHaveLength(1);
  expect(rules[0].origin).toBe("KTM");
  expect(rules[0].destination).toBe("PLQ");
  expect(rules[0].targetPrice).toBe(250);
  expect(rules[0].enabled).toBe(true);
 });
 it("rejects invalid routes, malformed dates and unsafe price targets", () => {
  const rules = normaliseAlertRules([
   { origin: "KTM", destination: "KTM", targetPrice: 100 },
   { origin: "KTM", destination: "PLQ", targetPrice: -10 },
   { origin: "KTM", destination: "PLQ", targetPrice: 1000001 },
   { origin: "KTM", destination: "PLQ", targetPrice: 100, id: 12, createdAt: "bad-date" }
  ]);
  expect(rules).toHaveLength(1);
  expect(rules[0].createdAt).toBe(new Date(0).toISOString());
 });
});

import { runSearch } from "../lib/search";

describe("first-run explicit demo mode", () => {
 it("returns sample routes without calling live providers when demo mode is requested", async () => {
  const response = await runSearch({ origins: ["KTM"], destination: "PLQ", departureDate: "2027-02-01", tripType: "round_trip", returnDate: "2027-02-08", adults: 1, checkedBags: 1, carryOnBags: 1, cabinClass: "economy", minConnectionHours: 4, allowSelfTransfer: true, allowGround: false, currency: "EUR", demoMode: true });
  expect(response.provider).toBe("demo");
  expect(response.routes.length).toBeGreaterThan(0);
  expect(response.routes.every(route => route.dataQuality === "DEMO")).toBe(true);
 });
});

import { budgetToCsv } from "../features/budget/lib/export-budget";

describe("trip budget CSV export", () => {
 it("exports shared and per-person expenses with a safe header", () => {
  const csv = budgetToCsv([
   { id: "hotel", label: "Hotel", category: "accommodation", amount: 300, currency: "EUR", perPerson: false },
   { id: "food", label: "=SUM(A1:A2)", category: "food", amount: 25, currency: "EUR", perPerson: true }
  ], 2, 400, "EUR");
  expect(csv).toContain('"Flights","Flight tickets","Group total","400"');
  expect(csv).toContain('"accommodation","Hotel","Group total","300"');
  expect(csv).toContain("\"'=SUM(A1:A2)\"");
 });
});

import { GLOBAL_HUB_AIRPORTS, selectHubCandidates } from "../lib/engine/hub-discovery";

describe("automatic geographic hub discovery", () => {
 it("considers a broad global airport pool rather than only IST, DOH and DXB", () => {
  expect(GLOBAL_HUB_AIRPORTS.length).toBeGreaterThanOrEqual(45);
  const hubs = selectHubCandidates("KTM", "PLQ");
  expect(hubs).toHaveLength(30);
  expect(hubs).toContain("IST");
  expect(hubs).toContain("DOH");
  expect(hubs).toContain("DXB");
  expect(hubs).toContain("DEL");
  expect(hubs).toContain("WAW");
  expect(hubs).not.toContain("KTM");
  expect(hubs).not.toContain("PLQ");
 });
 it("adds preferred hubs without turning the preference list into an allowlist", () => {
  const hubs = selectHubCandidates("KTM", "PLQ", ["MCT"], 18);
  expect(hubs[0]).toBe("MCT");
  expect(hubs).toContain("IST");
  expect(hubs).toContain("DOH");
  expect(hubs.length).toBe(18);
 });
 it("supports unknown airport coordinates with a broad deterministic fallback", () => {
  const hubs = selectHubCandidates("XYZ", "ABC", ["IST"], 10);
  expect(hubs).toHaveLength(10);
  expect(hubs[0]).toBe("IST");
 });
 it("respects safe hub limits and removes duplicate or invalid preferences", () => {
  const hubs = selectHubCandidates("KTM", "PLQ", ["IST", "IST", "bad", "KTM"], 100);
  expect(hubs).toHaveLength(49);
  expect(hubs[0]).toBe("IST");
  expect(hubs).not.toContain("KTM");
 });
});

describe("customer-friendly airport directory",()=>{
 it("maintains a broad global airport catalogue for country search",()=>{
  expect(AIRPORT_DIRECTORY.length).toBeGreaterThanOrEqual(80);
  expect(AIRPORT_COUNTRIES).toContain("Australia");
  expect(AIRPORT_COUNTRIES).toContain("New Zealand");
 });
 it("resolves IATA codes into complete airport identities",()=>{
  expect(formatAirport("KTM")).toContain("Tribhuvan International Airport");
  expect(formatAirport("KTM")).toContain("Nepal");
  expect(formatAirport("KTM")).toContain("(KTM)");
 });
 it("searches airport names, cities and countries",()=>{
  expect(findAirports("Nepal").map(item=>item.code)).toContain("KTM");
  expect(findAirports("Klaipeda")[0]?.code).toBe("PLQ");
  expect(AIRPORT_COUNTRIES).toContain("Lithuania");
 });
 it("returns multiple departure or arrival airports for a selected country",()=>{
  expect(findAirportsByCountry("Nepal",5).map(item=>item.code)).toEqual(expect.arrayContaining(["KTM","PKR","BWA","BIR"]));
 });
});
describe("multi-city itinerary composition",()=>{
 const make=(id:string,from:string,to:string,price:number):RouteOption=>({
  id,label:id,segments:[{from,to,departure:"2027-02-01T08:00:00Z",arrival:"2027-02-01T10:00:00Z",carrier:"XX",durationMinutes:120,baggageIncluded:null,source:"test"}],
  groundLegs:[],ticketPrice:price,baggageCost:0,transferCost:0,overnightCost:0,totalCost:price,currency:"EUR",durationMinutes:120,selfTransfer:false,risk:"LOW",warnings:[],sources:["test"],dataQuality:"LIVE"
 });
 it("combines separately searched multi-city legs and reconciles the total fare",()=>{
  const request:SearchRequest={origins:["KTM"],destination:"PLQ",departureDate:"2027-02-01",tripType:"multi_city",multiCityLegs:[{origin:"KTM",destination:"DOH",departureDate:"2027-02-01"},{origin:"DOH",destination:"PLQ",departureDate:"2027-02-05"}],adults:1,checkedBags:1,allowSelfTransfer:true,allowGround:false,currency:"EUR"};
  const second=make("two","DOH","PLQ",150);
  second.segments[0].departure="2027-02-05T08:00:00Z";
  second.segments[0].arrival="2027-02-05T10:00:00Z";
  const routes=composeMultiCityItineraries([[make("one","KTM","DOH",100)],[second]],request);
  expect(routes).toHaveLength(1);
  expect(routes[0].totalCost).toBe(250);
  expect(routes[0].segments).toHaveLength(2);
  expect(routes[0].tripType).toBe("multi_city");
  expect(routes[0].warnings.some(warning=>warning.includes("Multi-city flights"))).toBe(true);
 });

 it("rejects a same-day multi-city leg with an insufficient connection buffer",()=>{
  const request:SearchRequest={origins:["KTM"],destination:"PLQ",departureDate:"2027-02-01",tripType:"multi_city",multiCityLegs:[{origin:"KTM",destination:"DOH",departureDate:"2027-02-01"},{origin:"DOH",destination:"PLQ",departureDate:"2027-02-01"}],adults:1,checkedBags:1,allowSelfTransfer:true,allowGround:false,currency:"EUR"};
  const second=make("two","DOH","PLQ",150);
  second.segments[0].departure="2027-02-01T10:30:00Z";
  second.segments[0].arrival="2027-02-01T12:30:00Z";
  expect(composeMultiCityItineraries([[make("one","KTM","DOH",100)],[second]],request)).toEqual([]);
 });
 it("returns no complete itinerary when one requested leg has no fares",()=>{
  const request:SearchRequest={origins:["KTM"],destination:"PLQ",departureDate:"2027-02-01",tripType:"multi_city",multiCityLegs:[{origin:"KTM",destination:"DOH",departureDate:"2027-02-01"},{origin:"DOH",destination:"PLQ",departureDate:"2027-02-05"}],adults:1,checkedBags:1,allowSelfTransfer:true,allowGround:false,currency:"EUR"};
  expect(composeMultiCityItineraries([[make("one","KTM","DOH",100)],[]],request)).toEqual([]);
 });
});

describe("multi-city search orchestration",()=>{
 it("returns complete multi-city demo itineraries from separate flight-leg searches",async()=>{
  const response=await runSearch({
   origins:["KTM"],destination:"PLQ",departureDate:"2027-02-01",tripType:"multi_city",
   multiCityLegs:[
    {origin:"KTM",destination:"DOH",departureDate:"2027-02-01"},
    {origin:"DOH",destination:"PLQ",departureDate:"2027-02-05"}
   ],
   adults:1,checkedBags:1,carryOnBags:1,cabinClass:"economy",minConnectionHours:4,
   allowSelfTransfer:true,allowGround:false,currency:"EUR",demoMode:true
  });
  expect(response.provider).toBe("demo");
  expect(response.routes.length).toBeGreaterThan(0);
  expect(response.routes.every(route=>route.tripType==="multi_city"&&route.dataQuality==="DEMO")).toBe(true);
  expect((response.meta as {multiCityLegCount?:number}|undefined)?.multiCityLegCount).toBe(2);
 });
});
