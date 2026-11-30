import { NextResponse } from "next/server";
import { z } from "zod";
import { ignavPost } from "@/lib/providers/ignav-client";
import { buildSearchCacheKey, getOrCreateFlexibleDateResult } from "@/lib/search-cache";
import { safeApiError } from "@/lib/http/request";
import { apiErrorResponse, parseWithSchema, readJson } from "@/lib/http/api";
import { validateDateWindow } from "@/features/calendar/lib/date-window";
import { mergeFareDateResponses, type ProviderDateResponse } from "@/features/calendar/lib/merge-fare-dates";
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
  const input = parseWithSchema(schema, await readJson(request,10_000));
  const window = validateDateWindow(input.start,input.end,new Date().toISOString().slice(0,10),31);
  if (!window.valid) return NextResponse.json({error:window.message},{status:400});
  const cacheKey = buildSearchCacheKey(input, { provider: "ignav", ignavCredential: process.env.IGNAV_API_KEY, market: process.env.IGNAV_MARKET });
  const data = await getOrCreateFlexibleDateResult(cacheKey, async () => {
   const basePayload = {
    origin:input.origin,destination:input.destination,
    departure_date_range:{start:input.start,end:input.end},
    adults:input.adults ?? 1,checked_bags:(input.checkedBags ?? 0)*(input.adults ?? 1),
    market:process.env.IGNAV_MARKET||"LT"
   };
   // Always fetch a true one-way fare. When a return stay is selected, fetch
   // that fare independently so the calendar can display both price types.
   const oneWayPromise = ignavPost<ProviderDateResponse>("/fares/cheapest-dates",basePayload);
   const returnPromise = input.stayDays
    ? ignavPost<ProviderDateResponse>("/fares/cheapest-dates",{...basePayload,stay_days:input.stayDays})
    : Promise.resolve(null);
   const [oneWayResult,returnResult] = await Promise.allSettled([oneWayPromise,returnPromise]);
   if (oneWayResult.status === "rejected") throw oneWayResult.reason;
   const oneWayResponse = oneWayResult.value;
   const returnResponse = returnResult.status === "fulfilled" ? returnResult.value : null;
   const returnNotice = input.stayDays && returnResult.status === "rejected"
    ? "One-way prices loaded, but return prices could not be retrieved. Try again later."
    : undefined;
   const dates = mergeFareDateResponses(oneWayResponse,returnResponse ?? undefined);
   return { ...oneWayResponse, dates, ...(returnNotice ? {returnNotice} : {}) };
  });
  return NextResponse.json(data,{headers:{"Cache-Control":"private, max-age=60, stale-while-revalidate=300"}});
 } catch (error) {
  const mapped = apiErrorResponse(error,"Cheapest-date search failed. Check the route and provider configuration.");
  return NextResponse.json({error:mapped.error},{status:mapped.status});
 }
}
