import {describe,it,expect} from "vitest";
import {searchSchema} from "../lib/validation/search";
const valid={origins:["KTM","PKR"],destination:"PLQ",departureDate:"2027-02-01",tripType:"one_way",adults:1,checkedBags:1,carryOnBags:1,cabinClass:"economy",allowSelfTransfer:true,allowGround:false,currency:"EUR"};
describe("search request validation",()=>{
 it("accepts a valid multi-origin search",()=>expect(searchSchema.safeParse(valid).success).toBe(true));
 it("rejects invalid airport codes",()=>expect(searchSchema.safeParse({...valid,destination:"Palanga"}).success).toBe(false));
 it("requires a return date for round trips",()=>expect(searchSchema.safeParse({...valid,tripType:"round_trip"}).success).toBe(false));
 it("rejects return dates before departure",()=>expect(searchSchema.safeParse({...valid,tripType:"round_trip",returnDate:"2027-01-01"}).success).toBe(false));
 it("rejects the same airline in include and exclude filters",()=>expect(searchSchema.safeParse({...valid,airlinesInclude:["TK"],airlinesExclude:["TK"]}).success).toBe(false));
 it("rejects more than nine adults",()=>expect(searchSchema.safeParse({...valid,adults:10}).success).toBe(false));
});
describe("multi-city and country search validation",()=>{
 it("accepts a multi-city itinerary with ordered flight legs",()=>{
  const result=searchSchema.safeParse({...valid,tripType:"multi_city",multiCityLegs:[
   {origin:"KTM",destination:"DOH",departureDate:"2027-02-01"},
   {origin:"DOH",destination:"PLQ",departureDate:"2027-02-04"}
  ]});
  expect(result.success).toBe(true);
 });
 it("requires at least two legs for multi-city trips",()=>{
  expect(searchSchema.safeParse({...valid,tripType:"multi_city",multiCityLegs:[{origin:"KTM",destination:"PLQ",departureDate:"2027-02-01"}]}).success).toBe(false);
 });
 it("rejects multi-city dates that move backwards",()=>{
  expect(searchSchema.safeParse({...valid,tripType:"multi_city",multiCityLegs:[
   {origin:"KTM",destination:"DOH",departureDate:"2027-02-04"},
   {origin:"DOH",destination:"PLQ",departureDate:"2027-02-01"}
  ]}).success).toBe(false);
 });
 it("accepts country searches with multiple destination airports",()=>{
  expect(searchSchema.safeParse({...valid,destinationAirports:["PLQ","VNO","RIX"]}).success).toBe(true);
 });

 it("rejects duplicate destination airport codes",()=>{
  expect(searchSchema.safeParse({...valid,destinationAirports:["PLQ","PLQ"]}).success).toBe(false);
 });
 it("rejects destination airports that overlap departure airports",()=>{
  expect(searchSchema.safeParse({...valid,destinationAirports:["KTM","PLQ"]}).success).toBe(false);
 });
});
