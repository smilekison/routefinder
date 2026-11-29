type CacheEntry<T> = { expiresAt: number; promise: Promise<T> };

const DEFAULT_TTL_MS = 45_000;
const MAX_ENTRIES = 150;
const searchCache = new Map<string, CacheEntry<unknown>>();

/**
 * Small per-process cache for identical searches.
 *
 * It reduces duplicate upstream requests and coalesces concurrent identical
 * searches. It is deliberately short-lived because flight prices change.
 * Serverless instances do not share this cache; it is an optimisation, not a
 * durable or globally consistent cache.
 */
export function getOrCreateSearchResult<T>(
  key: string,
  load: () => Promise<T>,
  ttlMs = DEFAULT_TTL_MS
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
  const entry: CacheEntry<T> = { expiresAt: now + Math.max(1_000, ttlMs), promise };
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
