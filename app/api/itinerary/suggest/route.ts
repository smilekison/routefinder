import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { inclusiveTripDays } from "@/features/itinerary/lib/itinerary";
import { parseAiItinerary } from "@/features/itinerary/lib/ai-itinerary";
import { readJson, parseWithSchema } from "@/lib/http/api";
export const runtime = "nodejs";
const requestSchema = z.object({
 destination: z.string().trim().min(1).max(100),
 startDate: z.string(), endDate: z.string(),
 travellers: z.number().int().min(1).max(20),
 interests: z.array(z.enum(["culture","food","nature","history","family","adventure","relaxation"])).max(7),
});
export async function POST(request: NextRequest) {
 try {
  const input = parseWithSchema(requestSchema, await readJson(request, 8_000));
  const dayCount = inclusiveTripDays(input.startDate, input.endDate);
  if (dayCount < 1 || dayCount > 31) return NextResponse.json({ error: "Choose a trip of 1 to 31 days." }, { status: 400 });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return NextResponse.json({ error: "AI planning is not configured. Add OPENAI_API_KEY on the server." }, { status: 503 });
  const prompt = "Create a practical, editable travel itinerary for " + input.destination + " from " + input.startDate + " to " + input.endDate + " for " + input.travellers + " traveller(s). Interests: " + (input.interests.join(", ") || "general sightseeing") + ". Return JSON only with shape {days:[{dayIndex:number,title:string,notes:string,activities:[{title:string,description:string,time:string,category:string,durationHours:number}]}]}. Include exactly " + dayCount + " days indexed 0 to " + (dayCount - 1) + ", 2 to 4 realistic activities per day, logical geographic grouping and sensible pacing. Do not claim live availability, opening hours, current prices, or verified transport times. Do not include markdown fences.";
  const response = await fetch("https://api.openai.com/v1/responses", {
   method: "POST",
   headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
   body: JSON.stringify({ model: process.env.OPENAI_ITINERARY_MODEL || "gpt-6.2-sol", input: prompt, max_output_tokens: 3500, store: false }),
   signal: AbortSignal.timeout(25_000),
  });
  if (!response.ok) return NextResponse.json({ error: "The AI itinerary service is temporarily unavailable." }, { status: 502 });
  const payload = await response.json() as { output?: { content?: { type?: string; text?: string }[] }[] };
  const text = payload.output?.flatMap(item => item.content ?? []).filter(item => item.type === "output_text").map(item => item.text ?? "").join("\n") ?? "";
  const days = parseAiItinerary(text, dayCount);
  return NextResponse.json({ days, source: "openai" }, { headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
 } catch (error) {
  if (error instanceof Error && "status" in error && typeof (error as {status?:unknown}).status === "number") {
   const status = (error as {status:number}).status;
   if (status >= 400 && status < 500) return NextResponse.json({ error: error.message }, { status });
  }
  return NextResponse.json({ error: "Could not generate an AI itinerary. Try the editable starter suggestions instead." }, { status: 502 });
 }
}
