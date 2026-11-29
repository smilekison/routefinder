import { NextResponse } from "next/server";
import { z } from "zod";
import { ignavPost } from "@/lib/providers/ignav-client";
import { readJsonBody, safeApiError } from "@/lib/http/request";
const schema = z.object({
 origin:z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/),
 destination:z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/),
 start:z.string().date(), end:z.string().date(),
 adults:z.number().int().min(1).max(9).default(1),
 checkedBags:z.number().int().min(0).max(5).default(0),
 stayDays:z.number().int().min(1).max(365).optional()
}).refine(value => value.origin !== value.destination,{message:"Origin and destination must be different."});
export const runtime = "nodejs";
export async function POST(request: Request) {
 try {
  const input = schema.parse(await readJsonBody(request,10_000));
  const span = (Date.parse(input.end+"T00:00:00Z")-Date.parse(input.start+"T00:00:00Z"))/86_400_000;
  if (span < 0 || span > 30) return NextResponse.json({error:"Date range must span 1–31 days."},{status:400});
  if (input.start < new Date().toISOString().slice(0,10)) return NextResponse.json({error:"Start date cannot be in the past."},{status:400});
  const data = await ignavPost("/fares/cheapest-dates",{
   origin:input.origin,destination:input.destination,
   departure_date_range:{start:input.start,end:input.end},
   adults:input.adults,checked_bags:input.checkedBags*input.adults,
   stay_days:input.stayDays,market:process.env.IGNAV_MARKET||"LT"
  });
  return NextResponse.json(data,{headers:{"Cache-Control":"private, no-store"}});
 } catch (error) {
  const mapped = safeApiError(error,"Cheapest-date search failed. Check the route and provider configuration.");
  return NextResponse.json({error:mapped.error},{status:mapped.status});
 }
}
