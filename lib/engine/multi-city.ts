import type { RouteOption, SearchRequest, TicketGroup, MultiCityJourneyLeg } from "@/lib/types";

function ticketGroupsFor(items: RouteOption[]): TicketGroup[] {
 let offset = 0;
 const groups: TicketGroup[] = [];
 items.forEach((item, itemIndex) => {
  const ownGroups = item.ticketGroups?.length
   ? item.ticketGroups
   : [{ id: "leg-" + (itemIndex + 1), segmentIndexes: item.segments.map((_, index) => index), bookingId: item.bookingIds?.[0] ?? item.bookingId }];
  ownGroups.forEach((group, groupIndex) => groups.push({
   ...group,
   id: "leg-" + (itemIndex + 1) + "-" + (group.id || groupIndex),
   label: "Multi-city flight " + (itemIndex + 1),
   segmentIndexes: group.segmentIndexes.map(index => index + offset)
  }));
  offset += item.segments.length;
 });
 return groups;
}

function isValidLegOption(option: RouteOption, requested: NonNullable<SearchRequest["multiCityLegs"]>[number]): boolean {
 const first = option.segments[0];
 const last = option.segments.at(-1);
 if (!first || !last || first.from !== requested.origin || last.to !== requested.destination) return false;
 for (let index = 0; index < option.segments.length; index++) {
  const segment = option.segments[index];
  const departure = Date.parse(segment.departure);
  const arrival = Date.parse(segment.arrival);
  if (!Number.isFinite(departure) || !Number.isFinite(arrival) || arrival <= departure) return false;
  if (index > 0) {
   const previous = option.segments[index - 1];
   if (previous.to !== segment.from || departure < Date.parse(previous.arrival)) return false;
  }
 }
 return true;
}

type Combination = { items: RouteOption[]; cost: number; duration: number; currency: string };
function selectDiverseBeam(items: Combination[], maximum: number): Combination[] {
 if (items.length <= maximum) return items;
 const byCost = [...items].sort((a,b) => a.cost-b.cost || a.duration-b.duration);
 const byDuration = [...items].sort((a,b) => a.duration-b.duration || a.cost-b.cost);
 const selected = new Map<string, Combination>();
 const half = Math.ceil(maximum / 2);
 for (const item of byCost.slice(0,half)) selected.set(item.items.map(route=>route.id).join("|"),item);
 for (const item of byDuration.slice(0,maximum-half)) selected.set(item.items.map(route=>route.id).join("|"),item);
 for (const item of byCost) {
  if (selected.size >= maximum) break;
  selected.set(item.items.map(route=>route.id).join("|"),item);
 }
 return [...selected.values()].slice(0,maximum);
}

export function selectMultiCityCandidates(options: RouteOption[], maximum = 12): RouteOption[] {
 const limit = Math.max(2, Math.min(30, maximum));
 const byCost = [...options].sort((a,b)=>a.totalCost-b.totalCost || a.durationMinutes-b.durationMinutes);
 const byDuration = [...options].sort((a,b)=>a.durationMinutes-b.durationMinutes || a.totalCost-b.totalCost);
 const selected = new Map<string,RouteOption>();
 const half = Math.ceil(limit/2);
 for (const option of byCost.slice(0,half)) selected.set(option.id,option);
 for (const option of byDuration.slice(0,limit-half)) selected.set(option.id,option);
 for (const option of byCost) {
  if(selected.size>=limit) break;
  selected.set(option.id,option);
 }
 return [...selected.values()];
}

export function composeMultiCityItineraries(legs: RouteOption[][], request: SearchRequest, maximum = 40): RouteOption[] {
 const itinerary = request.multiCityLegs ?? [];
 if (legs.length < 2 || legs.length !== itinerary.length || legs.some((options,index) => !options.some(option => isValidLegOption(option,itinerary[index])))) return [];
 const limit = Math.max(1, Math.min(100, maximum));
 let combinations: Combination[] = [{items:[],cost:0,duration:0,currency:""}];
 for (let legIndex=0;legIndex<legs.length;legIndex++) {
  const requested=itinerary[legIndex];
  const validOptions=legs[legIndex].filter(option=>isValidLegOption(option,requested));
  const next:Combination[]=[];
  for(const current of combinations) for(const option of validOptions) {
   if(current.items.length && current.currency!==option.currency) continue;
   // For multi-city, maxPrice is the whole journey budget, not a per-flight-leg cap.
   if(request.maxPrice !== undefined && current.cost + option.totalCost > request.maxPrice) continue;
   const previous=current.items.at(-1);
   const previousSegment=previous?.segments.at(-1);
   const nextSegment=option.segments[0];
   if(previousSegment && nextSegment) {
    const previousArrival=Date.parse(previousSegment.arrival);
    const nextDeparture=Date.parse(nextSegment.departure);
    const airportBuffer=previousSegment.to===nextSegment.from?120:240;
    if(!Number.isFinite(previousArrival)||!Number.isFinite(nextDeparture)||nextDeparture-previousArrival<airportBuffer*60_000) continue;
   }
   next.push({items:[...current.items,option],cost:current.cost+option.totalCost,duration:current.duration+option.durationMinutes,currency:current.items.length?current.currency:option.currency});
  }
  combinations=selectDiverseBeam(next,limit);
  if(!combinations.length) break;
 }
 return combinations.map((combination,index)=>{
  const items=combination.items;
  const segments=items.flatMap(item=>item.segments);
  const journeyLegs:MultiCityJourneyLeg[]=[];
  let segmentOffset=0;
  items.forEach((item,itemIndex)=>{
   const first=item.segments[0],last=item.segments.at(-1);
   if(!first||!last) return;
   const previous=items[itemIndex-1]?.segments.at(-1);
   const timeBeforeMinutes=previous?Math.max(0,Math.round((Date.parse(first.departure)-Date.parse(previous.arrival))/60_000)):0;
   journeyLegs.push({
    legNumber:itemIndex+1,origin:requestedOrigin(itinerary,itemIndex),destination:requestedDestination(itinerary,itemIndex),
    departureDate:itinerary[itemIndex].departureDate,segmentStart:segmentOffset,segmentEnd:segmentOffset+item.segments.length-1,
    departure:first.departure,arrival:last.arrival,flightDurationMinutes:item.durationMinutes,timeBeforeMinutes,
    airportChangeBefore:Boolean(previous&&previous.to!==first.from)
   });
   segmentOffset+=item.segments.length;
  });
  const ticketPrice=items.reduce((sum,item)=>sum+item.ticketPrice,0);
  const baggageCost=items.reduce((sum,item)=>sum+item.baggageCost,0);
  const transferCost=items.reduce((sum,item)=>sum+item.transferCost,0);
  const overnightCost=items.reduce((sum,item)=>sum+item.overnightCost,0);
  const elapsed=segments.length?Date.parse(segments.at(-1)!.arrival)-Date.parse(segments[0].departure):Number.NaN;
  const airportChange=journeyLegs.some(leg=>leg.airportChangeBefore);
  const gaps=journeyLegs.filter(leg=>leg.legNumber>1);
  const warnings=[...new Set([
   ...items.flatMap(item=>item.warnings),
   "Multi-city flights are priced as separate legs. Confirm every booking, baggage allowance and fare rule independently.",
   "These are planned city-to-city legs, not protected airline connections. A delay or cancellation on one ticket may not protect later flights.",
   ...(airportChange?["A later flight departs from a different airport than the previous arrival. Arrange and price the ground transfer, and allow enough time."]:[]),
   ...(gaps.some(leg=>leg.timeBeforeMinutes<360)?["At least one inter-city flight is scheduled within six hours of the previous arrival. Check airport exit, immigration, baggage collection and check-in cut-offs."]:[])
  ])];
  return {
   id:"multi-"+index+"-"+items.map(item=>item.id).join("-"),
   label:itinerary.map(leg=>leg.origin+" → "+leg.destination).join(" · "),
   segments,groundLegs:items.flatMap(item=>item.groundLegs),ticketGroups:ticketGroupsFor(items),
   journeyLegs,ticketPrice,baggageCost,transferCost,overnightCost,totalCost:ticketPrice+baggageCost+transferCost+overnightCost,
   currency:items[0].currency,durationMinutes:combination.duration,
   ...(Number.isFinite(elapsed)&&elapsed>=0?{totalElapsedMinutes:Math.round(elapsed/60_000)}:{}),
   selfTransfer:true,risk:items.some(item=>item.risk==="HIGH")?"HIGH":"MEDIUM",warnings,
   sources:[...new Set(items.flatMap(item=>item.sources))],
   dataQuality:items.every(item=>item.dataQuality==="LIVE")?"LIVE":items.some(item=>item.dataQuality==="DEMO")?"DEMO":"ESTIMATE",
   observedAt:items.map(item=>item.observedAt).filter(Boolean).sort().at(-1),
   bookingIds:[...new Set(items.flatMap(item=>item.bookingIds??(item.bookingId?[item.bookingId]:[])))],
   tripType:"multi_city" as const
  };
 });
}
function requestedOrigin(legs:NonNullable<SearchRequest["multiCityLegs"]>,index:number){return legs[index].origin;}
function requestedDestination(legs:NonNullable<SearchRequest["multiCityLegs"]>,index:number){return legs[index].destination;}
