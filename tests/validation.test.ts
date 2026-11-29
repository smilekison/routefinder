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