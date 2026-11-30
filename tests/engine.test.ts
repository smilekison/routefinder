import {describe,it,expect} from "vitest";
import {calculateBaggageCost,calculateTotal} from "../lib/engine/pricing";
import {rankRoutes,estimateConnectionRisk} from "../lib/engine/optimizer";
import {connectionRisk,minutesBetween,validateConnection} from "../lib/engine/connections";
import {composeSelfTransfers} from "../lib/engine/route-composer";
import {filterRoutes} from "../lib/engine/filters";
import {formatDuration} from "../lib/engine/format";
import {freshnessLabel} from "../lib/engine/freshness";
import type {RouteOption} from "../lib/types";
const route=(id:string,totalCost:number,durationMinutes:number,risk:RouteOption["risk"]="LOW",segments:RouteOption["segments"]=[]):RouteOption=>({id,label:id,segments,groundLegs:[],ticketPrice:totalCost,baggageCost:0,transferCost:0,overnightCost:0,totalCost,currency:"EUR",durationMinutes,selfTransfer:false,risk,warnings:[],sources:[],dataQuality:"LIVE"});
describe("pricing and ranking",()=>{it("charges only bags not included",()=>expect(calculateBaggageCost([{from:"A",to:"B",departure:"",arrival:"",carrier:"",durationMinutes:0,baggageIncluded:true,source:""},{from:"B",to:"C",departure:"",arrival:"",carrier:"",durationMinutes:0,baggageIncluded:null,source:""}],1)).toBe(45));it("adds all cost components",()=>expect(calculateTotal({ticketPrice:300,baggageCost:40,transferCost:15,overnightCost:50})).toBe(405));it("sorts cheapest first",()=>expect(rankRoutes([route("b",500,300),route("a",400,600)]).map(r=>r.id)).toEqual(["a","b"]));it("uses duration and risk as deterministic tie-breakers for equal fares",()=>expect(rankRoutes([route("slow",200,600,"LOW"),route("fast",200,300,"MEDIUM")]).map(r=>r.id)).toEqual(["fast","slow"]));it("penalises high risk in balanced mode",()=>expect(rankRoutes([route("risky",300,400,"HIGH"),route("safe",350,400)],"BALANCED")[0].id).toBe("safe"));it("flags tight self transfers",()=>expect(estimateConnectionRisk("2027-01-27T10:00:00Z","2027-01-27T11:00:00Z",true)).toBe("HIGH"));});
describe("connections and filtering",()=>{const seg=(from:string,to:string,dep:string,arr:string)=>({from,to,departure:dep,arrival:arr,carrier:"XX",durationMinutes:60,baggageIncluded:null,source:"test"});it("calculates connection minutes",()=>expect(minutesBetween("2027-01-01T10:00:00Z","2027-01-01T15:00:00Z")).toBe(300));it("rejects airport changes",()=>expect(validateConnection(seg("A","B","2027-01-01T08:00Z","2027-01-01T10:00Z"),seg("C","D","2027-01-01T16:00Z","2027-01-01T18:00Z")).feasible).toBe(false));it("marks short connections high risk",()=>expect(connectionRisk(120)).toBe("HIGH"));it("marks overnight layovers medium risk",()=>expect(connectionRisk(14*60)).toBe("MEDIUM"));it("rejects excessively long layovers",()=>expect(validateConnection(seg("A","B","2027-01-01T08:00Z","2027-01-01T10:00Z"),seg("B","C","2027-01-03T12:00Z","2027-01-03T14:00Z")).feasible).toBe(false));it("filters by price",()=>expect(filterRoutes([route("cheap",100,60),route("costly",500,60)],{maxPrice:200,includeSelfTransfers:true}).map(r=>r.id)).toEqual(["cheap"]));it("filters one-booking and separate-ticket journeys distinctly",()=>{const single=route("single",100,60);const separate={...route("separate",150,300),selfTransfer:true,ticketGroups:[{id:"one",segmentIndexes:[0]},{id:"two",segmentIndexes:[1]}]};expect(filterRoutes([single,separate],{includeSelfTransfers:true,ticketType:"single"}).map(r=>r.id)).toEqual(["single"]);expect(filterRoutes([single,separate],{includeSelfTransfers:true,ticketType:"two"}).map(r=>r.id)).toEqual(["separate"]);});it("formats long durations",()=>expect(formatDuration(1500)).toBe("1d 1h 0m"));it("marks missing timestamps stale",()=>expect(freshnessLabel(null).stale).toBe(true));it("composes feasible same-airport legs",()=>{const a=route("a",100,120,"LOW",[seg("A","B","2027-01-01T08:00Z","2027-01-01T10:00Z")]),b=route("b",120,120,"LOW",[seg("B","C","2027-01-01T15:00Z","2027-01-01T17:00Z")]);const result=composeSelfTransfers([a],[b]);expect(result).toHaveLength(1);expect(result[0].totalCost).toBe(220);expect(result[0].selfTransfer).toBe(true);});it("preserves provider warnings and flight metadata when composing separate tickets",()=>{const a={...route("a",100,120,"LOW",[seg("A","B","2027-01-01T08:00:00Z","2027-01-01T10:00:00Z")]),warnings:["Checked-baggage allowance is not confirmed."],airlineCodes:["AA"],stops:0,bookingId:"booking-a"};const b={...route("b",120,120,"LOW",[seg("B","C","2027-01-01T15:00:00Z","2027-01-01T17:00:00Z")]),warnings:["Fare is unverified."],airlineCodes:["BB"],stops:0,bookingId:"booking-b"};const [combined]=composeSelfTransfers([a],[b]);expect(combined.warnings).toContain("Checked-baggage allowance is not confirmed.");expect(combined.warnings).toContain("Fare is unverified.");expect(combined.airlineCodes).toEqual(["AA","BB"]);expect(combined.bookingIds).toEqual(["booking-a","booking-b"]);expect(combined.ticketGroups).toHaveLength(2);expect(combined.stops).toBe(1);});it("rejects a connection below minimum buffer",()=>{const a=route("a",80,60,"LOW",[seg("A","B","2027-01-01T08:00Z","2027-01-01T10:00Z")]),b=route("b",90,60,"LOW",[seg("B","C","2027-01-01T11:00Z","2027-01-01T12:00Z")]);expect(composeSelfTransfers([a],[b])).toHaveLength(0);});});
import { composeRouteGraph } from "../lib/engine/route-graph";
describe("multi-hop route graph",()=>{
 const segment=(from:string,to:string,departure:string,arrival:string)=>({from,to,departure,arrival,carrier:"XX",durationMinutes:90,baggageIncluded:null,source:"test"});
 it("composes two intermediate airports into one validated itinerary",()=>{
  const edges=[
   route("ab",100,90,"LOW",[segment("A","B","2027-01-01T08:00:00Z","2027-01-01T09:30:00Z")]),
   route("bc",110,90,"LOW",[segment("B","C","2027-01-01T14:00:00Z","2027-01-01T15:30:00Z")]),
   route("cd",120,90,"LOW",[segment("C","D","2027-01-01T20:00:00Z","2027-01-01T21:30:00Z")])
  ];
  const result=composeRouteGraph(edges,"A","D",{maxFlightLegs:3,minimumConnectionMinutes:180});
  expect(result).toHaveLength(1);
  expect(result[0].segments.map(item=>item.from+"-"+item.to)).toEqual(["A-B","B-C","C-D"]);
  expect(result[0].selfTransfer).toBe(true);
 });
 it("does not reuse airports or accept an invalid short transfer",()=>{
  const edges=[
   route("ab",100,90,"LOW",[segment("A","B","2027-01-01T08:00:00Z","2027-01-01T09:30:00Z")]),
   route("ba",100,90,"LOW",[segment("B","A","2027-01-01T14:00:00Z","2027-01-01T15:30:00Z")]),
   route("bd",100,90,"LOW",[segment("B","D","2027-01-01T10:00:00Z","2027-01-01T11:30:00Z")])
  ];
  expect(composeRouteGraph(edges,"A","D",{maxFlightLegs:3,minimumConnectionMinutes:180})).toHaveLength(0);
 });
});

import { composeMultiCityItineraries, selectMultiCityCandidates } from "../lib/engine/multi-city";
describe("multi-city itinerary integrity and optimisation",()=>{
 const seg=(from:string,to:string,departure:string,arrival:string)=>({from,to,departure,arrival,carrier:"XX",durationMinutes:60,baggageIncluded:null,source:"test"});
 const option=(id:string,from:string,to:string,departure:string,arrival:string,duration:number,cost:number):RouteOption=>({...route(id,cost,duration,"LOW",[seg(from,to,departure,arrival)]),bookingId:id});
 const request={
  origins:["A"],destination:"C",departureDate:"2027-01-01",tripType:"multi_city" as const,
  multiCityLegs:[{origin:"A",destination:"B",departureDate:"2027-01-01"},{origin:"B",destination:"C",departureDate:"2027-01-03"}],
  adults:1,checkedBags:1,allowSelfTransfer:false,allowGround:false,currency:"EUR"
 };
 it("rejects provider results that do not match the requested leg endpoints",()=>{
  const result=composeMultiCityItineraries([
   [option("wrong","A","X","2027-01-01T08:00:00Z","2027-01-01T09:00:00Z",60,100)],
   [option("bc","B","C","2027-01-03T08:00:00Z","2027-01-03T09:00:00Z",60,100)]
  ],request);
  expect(result).toHaveLength(0);
 });
 it("rejects broken or backwards segment connections inside a leg",()=>{
  const broken={...option("broken","A","B","2027-01-01T08:00:00Z","2027-01-01T09:00:00Z",60,100),segments:[
   seg("A","X","2027-01-01T08:00:00Z","2027-01-01T09:00:00Z"),
   seg("Y","B","2027-01-01T10:00:00Z","2027-01-01T11:00:00Z")
  ]};
  expect(composeMultiCityItineraries([[broken],[option("bc","B","C","2027-01-03T08:00:00Z","2027-01-03T09:00:00Z",60,100)]],request)).toHaveLength(0);
 });
 it("preserves each requested city leg and separates flight time from whole-trip elapsed time",()=>{
  const result=composeMultiCityItineraries([
   [option("ab","A","B","2027-01-01T08:00:00Z","2027-01-01T09:00:00Z",60,100)],
   [option("bc","B","C","2027-01-03T08:00:00Z","2027-01-03T09:00:00Z",60,120)]
  ],request);
  expect(result).toHaveLength(1);
  expect(result[0].durationMinutes).toBe(120);
  expect(result[0].totalElapsedMinutes).toBe(2940);
  expect(result[0].journeyLegs?.map(leg=>[leg.origin,leg.destination,leg.segmentStart,leg.segmentEnd])).toEqual([["A","B",0,0],["B","C",1,1]]);
 });
 it("keeps a fastest candidate even when it is not among the cheapest",()=>{
  const candidates=[option("cheap-1","A","B","2027-01-01T08:00:00Z","2027-01-01T09:00:00Z",600,100),option("cheap-2","A","B","2027-01-01T10:00:00Z","2027-01-01T11:00:00Z",500,110),option("fast","A","B","2027-01-01T12:00:00Z","2027-01-01T13:00:00Z",100,500)];
  expect(selectMultiCityCandidates(candidates,2).map(item=>item.id)).toContain("fast");
 });
 it("rejects inter-city departures that leave too soon after arrival",()=>{
  const result=composeMultiCityItineraries([
   [option("ab","A","B","2027-01-01T08:00:00Z","2027-01-01T09:00:00Z",60,100)],
   [option("bc","B","C","2027-01-01T10:00:00Z","2027-01-01T11:00:00Z",60,100)]
  ],{...request,multiCityLegs:[request.multiCityLegs[0],{...request.multiCityLegs[1],departureDate:"2027-01-01"}]});
  expect(result).toHaveLength(0);
 });
});

it("applies the maximum price to the complete multi-city journey",()=>{
 const cheap=(id:string,from:string,to:string,departure:string,arrival:string,cost:number):RouteOption=>({...route(id,cost,60,"LOW",[{from,to,departure,arrival,carrier:"XX",durationMinutes:60,baggageIncluded:true,source:"test"}])});
 const legs=[
  [cheap("ab","A","B","2027-01-01T08:00:00Z","2027-01-01T09:00:00Z",120)],
  [cheap("bc","B","C","2027-01-03T08:00:00Z","2027-01-03T09:00:00Z",140)]
 ];
 const request={origins:["A"],destination:"C",departureDate:"2027-01-01",tripType:"multi_city" as const,multiCityLegs:[{origin:"A",destination:"B",departureDate:"2027-01-01"},{origin:"B",destination:"C",departureDate:"2027-01-03"}],adults:1,checkedBags:0,allowSelfTransfer:false,allowGround:false,currency:"EUR",maxPrice:250};
 expect(composeMultiCityItineraries(legs,request)).toHaveLength(0);
 expect(composeMultiCityItineraries(legs,{...request,maxPrice:260})).toHaveLength(1);
});
