type CacheEntry<T> = {
  expiresAt: number;
  promise: Promise<T>;
};

const DEFAULT_TTL_MS = 45_000;
const MAX_ENTRIES = 150;
const searchCache = new Map<string, CacheEntry<unknown>>();

function configuredTtlMs(): number {
  const seconds = Number(process.env.ROUTEFINDER_SEARCH_CACHE_TTL_SECONDS);
  if (!Number.isFinite(seconds) || seconds <= 0) return DEFAULT_TTL_MS;
  return Math.max(5, Math.min(3600, Math.floor(seconds))) * 1000;
}

export function getSearchCacheTtlMs(): number {
  return configuredTtlMs();
}

/**
 * In-process result cache and in-flight request coalescer.
 * It reduces repeated provider spend but is not shared between server
 * processes or serverless instances. For multi-instance deployments, use
 * Redis or a shared cache adapter.
 */
export function getOrCreateSearchResult<T>(
  key: string,
  load: () => Promise<T>,
  ttlMs = configuredTtlMs()
): Promise<T> {
  const now = Date.now();
  const cached = searchCache.get(key) as CacheEntry<T> | undefined;

  if (cached && cached.expiresAt > now) {
    searchCache.delete(key);
    searchCache.set(key, cached);
    return cached.promise;
  }
  if (cached) searchCache.delete(key);

  const promise = Promise.resolve().then(load);
  const entry: CacheEntry<T> = {
    expiresAt: now + Math.max(1_000, ttlMs),
    promise,
  };
  searchCache.set(key, entry);

  while (searchCache.size > MAX_ENTRIES) {
    const oldestKey = searchCache.keys().next().value;
    if (oldestKey === undefined) break;
    searchCache.delete(oldestKey);
  }

  void promise.catch(() => {
    if (searchCache.get(key) === entry) searchCache.delete(key);
  });
  return promise;
}

export function clearSearchResultCache(): void {
  searchCache.clear();
}

export function getSearchCacheStats(): { entries: number; maxEntries: number; ttlMs: number } {
  return {
    entries: searchCache.size,
    maxEntries: MAX_ENTRIES,
    ttlMs: configuredTtlMs(),
  };
}
