import {z} from "zod";
export const searchSchema=z.object({
origins:z.array(z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/)).min(1).max(5),
destination:z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/),departureDate:z.string().date(),returnDate:z.string().date().optional(),
tripType:z.enum(["one_way","round_trip"]).default("one_way"),adults:z.number().int().min(1).max(9),checkedBags:z.number().int().min(0).max(5),
carryOnBags:z.number().int().min(0).max(5).default(0),cabinClass:z.enum(["economy","premium_economy","business","first"]).default("economy"),
maxStops:z.union([z.literal(0),z.literal(1),z.literal(2)]).optional(),maxPrice:z.number().positive().optional(),minConnectionHours:z.number().int().min(2).max(24).default(4),
airlinesInclude:z.array(z.string().regex(/^[A-Z0-9]{2}$/)).max(20).default([]),airlinesExclude:z.array(z.string().regex(/^[A-Z0-9]{2}$/)).max(20).default([]),
allowSelfTransfer:z.boolean().default(false),allowGround:z.boolean().default(false),currency:z.string().regex(/^[A-Z]{3}$/).default("EUR"),demoMode:z.boolean().default(false)
}).superRefine((v,c)=>{if(v.tripType==="round_trip"&&!v.returnDate)c.addIssue({code:"custom",path:["returnDate"],message:"Return date is required"});if(v.returnDate&&v.returnDate<v.departureDate)c.addIssue({code:"custom",path:["returnDate"],message:"Return date must not precede departure"});if(v.airlinesInclude.some(x=>v.airlinesExclude.includes(x)))c.addIssue({code:"custom",path:["airlinesInclude"],message:"An airline cannot be both included and excluded"});});