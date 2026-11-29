import { createHash } from "node:crypto";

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

function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

function sharedKey(key: string) {
  const digest = createHash("sha256").update(key).digest("hex");
  return "routefinder:cache:" + digest;
}

async function redisCommand<T>(command: Array<string>): Promise<T | undefined> {
  const config = redisConfig();
  if (!config) return undefined;
  try {
    const response = await fetch(config.url, {
      method: "POST",
      headers: {
        Authorization: "Bearer " + config.token,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(command),
      cache: "no-store",
      signal: AbortSignal.timeout(1500)
    });
    if (!response.ok) return undefined;
    const payload = await response.json() as { result?: T };
    return payload.result;
  } catch {
    // Shared-cache outages must never prevent a provider search from running.
    return undefined;
  }
}

async function readShared<T>(key: string): Promise<T | undefined> {
  const value = await redisCommand<string>(["GET", sharedKey(key)]);
  if (typeof value !== "string") return undefined;
  try {
    return JSON.parse(value) as T;
  } catch {
    return undefined;
  }
}

async function writeShared<T>(key: string, value: T, ttlMs: number): Promise<void> {
  let serialised: string;
  try {
    serialised = JSON.stringify(value);
  } catch {
    return;
  }
  if (serialised === undefined) return;
  const ttlSeconds = Math.max(1, Math.ceil(ttlMs / 1000));
  await redisCommand(["SET", sharedKey(key), serialised, "EX", String(ttlSeconds)]);
}

/** Include non-secret provider/config fingerprints so changed search settings cannot reuse stale results. */
export function buildSearchCacheKey(input: unknown, namespace: Record<string, string | undefined>): string {
  const fingerprint = createHash("sha256").update(JSON.stringify(namespace)).digest("hex").slice(0, 20);
  return JSON.stringify({ input, namespaceFingerprint: fingerprint });
}

export function getSearchCacheTtlMs(): number {
  return configuredTtlMs();
}

/**
 * In-process LRU cache and in-flight request coalescer.
 * When Upstash Redis REST credentials are configured, completed results are
 * also shared across server instances. Local coalescing remains the fast path.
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

  const effectiveTtl = Math.max(1_000, ttlMs);
  const promise = Promise.resolve().then(async () => {
    const shared = await readShared<T>(key);
    if (shared !== undefined) return shared;
    const value = await load();
    void writeShared(key, value, effectiveTtl);
    return value;
  });
  const entry: CacheEntry<T> = {
    expiresAt: now + effectiveTtl,
    promise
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

export function getSearchCacheStats(): { entries: number; maxEntries: number; ttlMs: number; sharedEnabled: boolean } {
  return {
    entries: searchCache.size,
    maxEntries: MAX_ENTRIES,
    ttlMs: configuredTtlMs(),
    sharedEnabled: Boolean(redisConfig())
  };
}

const flexibleDateCache = new Map<string, CacheEntry<unknown>>();

export function getOrCreateFlexibleDateResult<T>(
  key: string,
  load: () => Promise<T>,
  ttlMs = Math.max(60_000, configuredTtlMs())
): Promise<T> {
  const now = Date.now();
  const cached = flexibleDateCache.get(key) as CacheEntry<T> | undefined;
  if (cached && cached.expiresAt > now) {
    flexibleDateCache.delete(key);
    flexibleDateCache.set(key, cached);
    return cached.promise;
  }
  if (cached) flexibleDateCache.delete(key);

  const effectiveTtl = Math.max(60_000, ttlMs);
  const promise = Promise.resolve().then(async () => {
    const shared = await readShared<T>("flexible:" + key);
    if (shared !== undefined) return shared;
    const value = await load();
    void writeShared("flexible:" + key, value, effectiveTtl);
    return value;
  });
  const entry: CacheEntry<T> = { expiresAt: now + effectiveTtl, promise };
  flexibleDateCache.set(key, entry);
  while (flexibleDateCache.size > 50) {
    const oldestKey = flexibleDateCache.keys().next().value;
    if (oldestKey === undefined) break;
    flexibleDateCache.delete(oldestKey);
  }
  void promise.catch(() => {
    if (flexibleDateCache.get(key) === entry) flexibleDateCache.delete(key);
  });
  return promise;
}

export function clearFlexibleDateCache(): void {
  flexibleDateCache.clear();
}
