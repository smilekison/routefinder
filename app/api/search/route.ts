import { NextResponse } from "next/server";
import { runSearch } from "@/lib/search";
import { getOrCreateSearchResult, getSearchCacheStats, getSearchCacheTtlMs } from "@/lib/search-cache";
import { readJsonBody, safeApiError } from "@/lib/http/request";
import { searchSchema } from "@/lib/validation/search";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const rawInput = await readJsonBody(request, 20_000);
    const input = searchSchema.parse(rawInput);
    const cacheKey = JSON.stringify(input);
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
    const mapped = safeApiError(
      error,
      "Flight search failed. Check your search details and provider configuration.",
    );
    return NextResponse.json({ error: mapped.error }, { status: mapped.status });
  }
}
