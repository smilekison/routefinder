import type {RouteOption,Segment} from "../types";
export function calculateBaggageCost(segments:Segment[],checkedBags:number){return segments.reduce((sum,s)=>sum+(s.baggageIncluded===true?0:(s.baggagePrice??45)*checkedBags),0);}
export function calculateTotal(input:Pick<RouteOption,"ticketPrice"|"baggageCost"|"transferCost"|"overnightCost">){return Math.round((input.ticketPrice+input.baggageCost+input.transferCost+input.overnightCost)*100)/100;}
