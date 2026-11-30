import {z} from "zod";
const airportCode = z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/);
const multiCityLegSchema = z.object({origin:airportCode,destination:airportCode,departureDate:z.string().date()}).superRefine((leg,ctx)=>{if(leg.origin===leg.destination)ctx.addIssue({code:"custom",path:["destination"],message:"A multi-city leg must use different departure and arrival airports."});});
export const searchSchema=z.object({
origins:z.array(airportCode).min(1).max(5),
destination:airportCode,
destinationAirports:z.array(airportCode).max(8).optional(),
departureDate:z.string().date(),
returnDate:z.string().date().optional(),
tripType:z.enum(["one_way","round_trip","multi_city"]).default("one_way"),
multiCityLegs:z.array(multiCityLegSchema).min(2).max(6).optional(),
adults:z.number().int().min(1).max(9),
checkedBags:z.number().int().min(0).max(5),
carryOnBags:z.number().int().min(0).max(5).default(0),
cabinClass:z.enum(["economy","premium_economy","business","first"]).default("economy"),
maxStops:z.union([z.literal(0),z.literal(1),z.literal(2)]).optional(),
maxPrice:z.number().positive().optional(),
minConnectionHours:z.number().int().min(2).max(24).default(4),
airlinesInclude:z.array(z.string().regex(/^[A-Z0-9]{2}$/)).max(20).default([]),
airlinesExclude:z.array(z.string().regex(/^[A-Z0-9]{2}$/)).max(20).default([]),
allowSelfTransfer:z.boolean().default(false),
allowGround:z.boolean().default(false),
currency:z.string().regex(/^[A-Z]{3}$/).default("EUR"),
demoMode:z.boolean().default(false)
}).superRefine((v,c)=>{
 if(v.tripType==="round_trip"&&!v.returnDate)c.addIssue({code:"custom",path:["returnDate"],message:"Return date is required"});
 if(v.returnDate&&v.returnDate<v.departureDate)c.addIssue({code:"custom",path:["returnDate"],message:"Return date must not precede departure"});
 if(v.airlinesInclude.some(x=>v.airlinesExclude.includes(x)))c.addIssue({code:"custom",path:["airlinesInclude"],message:"An airline cannot be both included and excluded"});
 if(v.tripType==="multi_city"&&(!v.multiCityLegs||v.multiCityLegs.length<2))c.addIssue({code:"custom",path:["multiCityLegs"],message:"Add at least two flight legs for a multi-city trip."});
 if(v.tripType!=="multi_city"&&v.multiCityLegs?.length)c.addIssue({code:"custom",path:["multiCityLegs"],message:"Multi-city legs require multi-city trip type."});
 if(v.tripType==="multi_city"&&v.multiCityLegs){
  for(let i=1;i<v.multiCityLegs.length;i++){
   if(v.multiCityLegs[i].departureDate<v.multiCityLegs[i-1].departureDate)c.addIssue({code:"custom",path:["multiCityLegs",i,"departureDate"],message:"Each multi-city leg must be on or after the previous leg's departure date."});
  }
 }
 if(v.destinationAirports && new Set(v.destinationAirports).size !== v.destinationAirports.length)c.addIssue({code:"custom",path:["destinationAirports"],message:"Destination airports must be unique."});
 if(v.destinationAirports?.some(code=>v.origins.includes(code)))c.addIssue({code:"custom",path:["destinationAirports"],message:"A destination airport cannot also be selected as a departure airport."});
});
