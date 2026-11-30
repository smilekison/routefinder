import { NextResponse } from "next/server";
import { runSearch } from "@/lib/search";
import { buildSearchCacheKey, getOrCreateSearchResult, getSearchCacheStats, getSearchCacheTtlMs } from "@/lib/search-cache";
import { readJsonBody, safeApiError } from "@/lib/http/request";
import { apiErrorResponse, parseWithSchema, readJson } from "@/lib/http/api";
import { searchSchema } from "@/lib/validation/search";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const rawInput = await readJson(request, 20_000);
    const input = parseWithSchema(searchSchema, rawInput);
    const provider = input.demoMode
      ? "demo"
      : process.env.IGNAV_API_KEY
        ? "ignav"
        : process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET
          ? "amadeus"
          : process.env.ENABLE_DEMO_RESULTS === "true" ? "demo" : "external";
    const cacheKey = buildSearchCacheKey(input, {
      provider,
      ignavCredential: process.env.IGNAV_API_KEY,
      amadeusClientId: process.env.AMADEUS_CLIENT_ID,
      amadeusClientSecret: process.env.AMADEUS_CLIENT_SECRET,
      amadeusBaseUrl: process.env.AMADEUS_BASE_URL,
      ignavMarket: process.env.IGNAV_MARKET,
      searchProfile: process.env.ROUTEFINDER_SEARCH_PROFILE,
      maxHubs: process.env.ROUTEFINDER_MAX_HUBS,
      maxProviderCalls: process.env.ROUTEFINDER_MAX_PROVIDER_CALLS,
      preferredHubs: process.env.ROUTEFINDER_HUBS
    });
    const startedAt = Date.now();
    const result = await getOrCreateSearchResult(cacheKey, () => runSearch(input));
    const cache = getSearchCacheStats();

    return NextResponse.json(
      {
        ...result,
        meta: {
          ...(result.meta ?? {}),
          requestDiagnostics: {
            durationMs: Date.now() - startedAt,
            cacheTtlSeconds: Math.round(getSearchCacheTtlMs() / 1000),
            cacheEntries: cache.entries,
            cacheMaxEntries: cache.maxEntries,
            sharedCacheEnabled: cache.sharedEnabled,
          },
        },
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    const mapped = apiErrorResponse(error, "Flight search failed. Check your search details and provider configuration.");
    if (mapped.status !== 500 || error instanceof Error && error.name === "ApiRequestError") {
      return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    }
    const legacyMapped = safeApiError(
      error,
      "Flight search failed. Check your search details and provider configuration.",
    );
    return NextResponse.json({ error: legacyMapped.error }, { status: legacyMapped.status });
  }
}
