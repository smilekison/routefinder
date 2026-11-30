import type { RouteOption, SearchRequest, Segment } from "../types";
const paths = [
 { label: "Single-ticket connection via Vilnius", via: ["VNO"], price: 510, risk: "LOW" as const, selfTransfer: false },
 { label: "Independent tickets via Zurich", via: ["DXB", "ZRH", "VNO"], price: 485, risk: "MEDIUM" as const, selfTransfer: true },
 { label: "Independent tickets via Vienna", via: ["IST", "VIE", "VNO"], price: 535, risk: "MEDIUM" as const, selfTransfer: true },
 { label: "Independent tickets via Copenhagen", via: ["DOH", "CPH"], price: 590, risk: "LOW" as const, selfTransfer: true },
 { label: "Independent tickets via Riga", via: ["DXB", "RIX"], price: 520, risk: "MEDIUM" as const, selfTransfer: true }
];
function makeSegments(points: string[], date: string, pathIndex: number): {segments:Segment[];duration:number} {
 let cursor = new Date(date + "T06:00:00Z").getTime();
 let duration = 0;
 const segments = points.slice(0,-1).map((from,index) => {
  const flightMinutes = 150 + ((pathIndex + index) % 3) * 55;
  const departure = new Date(cursor).toISOString();
  const arrival = new Date(cursor + flightMinutes * 60_000).toISOString();
  cursor += flightMinutes * 60_000;
  duration += flightMinutes;
  if (index < points.length - 2) { cursor += 105 * 60_000; duration += 105; }
  return {from,to:points[index+1],departure,arrival,carrier:"Demo Airways",flightNumber:"DEMO-"+(100+pathIndex*10+index),durationMinutes:flightMinutes,baggageIncluded:null,source:"Illustrative demo scenario — not a live fare"};
 });
 return {segments,duration};
}
export function demoRoutes(request: SearchRequest): RouteOption[] {
 return paths.flatMap((path,pathIndex) => request.origins.map(origin => {
  const outboundPoints = [origin,...path.via,request.destination];
  const outbound = makeSegments(outboundPoints,request.departureDate,pathIndex);
  const isReturn = request.tripType === "round_trip" && Boolean(request.returnDate);
  const inbound = isReturn ? makeSegments([...outboundPoints].reverse(),request.returnDate!,pathIndex+1) : {segments:[],duration:0};
  const segments = [...outbound.segments,...inbound.segments];
  const ticketPrice = Math.round(path.price * (isReturn ? 1.82 : 1));
  const baggageCost = request.checkedBags * request.adults * 45 * (isReturn ? 2 : 1);
  const durationMinutes = outbound.duration + inbound.duration;
  return {
   id:"demo-"+origin+"-"+pathIndex+(isReturn?"-return":""),
   label:origin+" → "+path.label+(isReturn?" · Return":""),
   segments,groundLegs:[],ticketPrice,baggageCost,transferCost:0,overnightCost:0,
   totalCost:ticketPrice+baggageCost,currency:request.currency,durationMinutes,
   selfTransfer:path.selfTransfer,risk:path.risk,
   warnings:["Illustrative route only. Not bookable and not a current fare.",...(path.selfTransfer?["Separate tickets are not protected connections; verify baggage, immigration and transit-entry requirements."]:[])],
   sources:["RouteFinder demo data"],dataQuality:"DEMO",tripType:request.tripType??"one_way"
  };
 }));
}
