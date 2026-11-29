import type { RouteOption, SearchRequest } from "../types";
const paths = [
 { label: "Single-ticket connection via Vilnius", via: ["VNO"], price: 510, risk: "LOW" as const, selfTransfer: false },
 { label: "Independent tickets via Zurich", via: ["DXB", "ZRH", "VNO"], price: 485, risk: "MEDIUM" as const, selfTransfer: true },
 { label: "Independent tickets via Vienna", via: ["IST", "VIE", "VNO"], price: 535, risk: "MEDIUM" as const, selfTransfer: true },
 { label: "Independent tickets via Copenhagen", via: ["DOH", "CPH"], price: 590, risk: "LOW" as const, selfTransfer: true },
 { label: "Independent tickets via Riga", via: ["DXB", "RIX"], price: 520, risk: "MEDIUM" as const, selfTransfer: true }
];
export function demoRoutes(request: SearchRequest): RouteOption[] {
 return paths.flatMap((path,pathIndex) => request.origins.map(origin => {
  const points = [origin, ...path.via, request.destination];
  let cursor = new Date(request.departureDate + "T06:00:00Z").getTime();
  const segments = points.slice(0,-1).map((from,index) => {
   const durationMinutes = 150 + ((pathIndex + index) % 3) * 55;
   const departure = new Date(cursor).toISOString();
   const arrival = new Date(cursor + durationMinutes * 60_000).toISOString();
   cursor += (durationMinutes + (index < points.length - 2 ? 105 : 0)) * 60_000;
   return { from, to: points[index + 1], departure, arrival, carrier: "Demo Airways", flightNumber: "DEMO-" + (100 + pathIndex * 10 + index), durationMinutes, baggageIncluded: null, source: "Illustrative demo scenario — not a live fare" };
  });
  const durationMinutes = Math.round((cursor - new Date(request.departureDate + "T06:00:00Z").getTime()) / 60_000);
  const baggageCost = request.checkedBags * request.adults * 45;
  return {
   id: "demo-" + origin + "-" + pathIndex,
   label: origin + " → " + path.label,
   segments,
   groundLegs: [],
   ticketPrice: path.price,
   baggageCost,
   transferCost: 0,
   overnightCost: 0,
   totalCost: path.price + baggageCost,
   currency: request.currency,
   durationMinutes,
   selfTransfer: path.selfTransfer,
   risk: path.risk,
   warnings: ["Illustrative route only. Not bookable and not a current fare.", ...(path.selfTransfer ? ["Separate tickets are not protected connections; verify baggage, immigration and transit-entry requirements."] : [])],
   sources: ["RouteFinder demo data"],
   dataQuality: "DEMO"
  };
 }));
}
