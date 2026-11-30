import { NextResponse } from "next/server";
import { z } from "zod";
import { getIgnavBookingLinks } from "@/lib/providers/ignav";
import { buildSearchCacheKey, getOrCreateSearchResult } from "@/lib/search-cache";
import { safeApiError } from "@/lib/http/request";
import { apiErrorResponse, parseWithSchema, readJson } from "@/lib/http/api";

const schema = z.object({
  ignavId: z.string().trim().min(8).max(128).regex(/^[a-zA-Z0-9_-]+$/),
});

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const input = parseWithSchema(schema, await readJson(request, 5_000));
    const bookingLinks = await getOrCreateSearchResult(
      buildSearchCacheKey({ ignavId: input.ignavId }, { provider: "ignav", credential: process.env.IGNAV_API_KEY }),
      () => getIgnavBookingLinks(input.ignavId),
      5 * 60 * 1000,
    );
    return NextResponse.json(
      { bookingLinks },
      { headers: { "Cache-Control": "private, max-age=120, stale-while-revalidate=300" } },
    );
  } catch (error) {
    const mapped = apiErrorResponse(error, "Booking options could not be retrieved. Try again or visit the airline directly.");
    return NextResponse.json({ error: mapped.error }, { status: mapped.status });
  }
}
