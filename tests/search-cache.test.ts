import { afterEach, describe, expect, it, vi } from "vitest";
import { buildSearchCacheKey, clearSearchResultCache, clearFlexibleDateCache, getOrCreateSearchResult, getOrCreateFlexibleDateResult, getSearchCacheTtlMs } from "../lib/search-cache";

afterEach(() => {
  clearSearchResultCache();
  clearFlexibleDateCache();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("search cache namespace", () => {
  it("changes when provider configuration changes without exposing credentials", () => {
    const input = { origins: ["KTM"], destination: "PLQ" };
    const first = buildSearchCacheKey(input, { provider: "ignav", credential: "private-api-key", profile: "balanced" });
    const same = buildSearchCacheKey(input, { provider: "ignav", credential: "private-api-key", profile: "balanced" });
    const changed = buildSearchCacheKey(input, { provider: "ignav", credential: "private-api-key", profile: "discovery" });
    expect(first).toBe(same);
    expect(first).not.toBe(changed);
    expect(first).not.toContain("private-api-key");
  });
});

describe("short-lived search result cache", () => {
  it("coalesces concurrent requests with the same key", async () => {
    const load = vi.fn(async () => ({ routes: ["KTM-LHR"] }));
    const [first, second] = await Promise.all([
      getOrCreateSearchResult("same-search", load),
      getOrCreateSearchResult("same-search", load)
    ]);
    expect(first).toEqual(second);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("reuses a completed result for an identical search", async () => {
    const load = vi.fn(async () => "cached");
    await getOrCreateSearchResult("same-search", load);
    await getOrCreateSearchResult("same-search", load);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("does not cache rejected searches", async () => {
    const load = vi.fn()
      .mockRejectedValueOnce(new Error("provider unavailable"))
      .mockResolvedValueOnce("recovered");
    await expect(getOrCreateSearchResult("retry-search", load)).rejects.toThrow("provider unavailable");
    await expect(getOrCreateSearchResult("retry-search", load)).resolves.toBe("recovered");
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("reuses completed results from the optional shared Redis cache", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.example");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
    const cached = { routes: ["KTM-PLQ"] };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ result: JSON.stringify(cached) }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const load = vi.fn(async () => ({ routes: ["fresh-result"] }));

    await expect(getOrCreateSearchResult("shared-search", load)).resolves.toEqual(cached);
    expect(load).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("keeps different search keys isolated", async () => {
    const load = vi.fn(async (value: string) => value);
    await expect(getOrCreateSearchResult("KTM-LHR", () => load("KTM-LHR"))).resolves.toBe("KTM-LHR");
    await expect(getOrCreateSearchResult("KTM-DOH", () => load("KTM-DOH"))).resolves.toBe("KTM-DOH");
    expect(load).toHaveBeenCalledTimes(2);
  });
});


describe("flexible-date cache", () => {
  it("coalesces identical flexible-date fare requests", async () => {
    const load = vi.fn(async () => ({ dates: [{ date: "2027-02-01", price: 190 }] }));
    const [first, second] = await Promise.all([
      getOrCreateFlexibleDateResult("KTM-PLQ-2027-02", load),
      getOrCreateFlexibleDateResult("KTM-PLQ-2027-02", load),
    ]);
    expect(first).toEqual(second);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("does not share results across different flexible-date filters", async () => {
    const load = vi.fn(async (key: string) => key);
    await getOrCreateFlexibleDateResult("KTM-PLQ-Feb", () => load("Feb"));
    await getOrCreateFlexibleDateResult("KTM-PLQ-Mar", () => load("Mar"));
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("does not cache rejected flexible-date requests", async () => {
    const load = vi.fn()
      .mockRejectedValueOnce(new Error("quota limit"))
      .mockResolvedValueOnce("recovered");
    await expect(getOrCreateFlexibleDateResult("date-retry", load)).rejects.toThrow("quota limit");
    await expect(getOrCreateFlexibleDateResult("date-retry", load)).resolves.toBe("recovered");
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("supports server-configured search cache TTL", () => {
    vi.stubEnv("ROUTEFINDER_SEARCH_CACHE_TTL_SECONDS", "900");
    expect(getSearchCacheTtlMs()).toBe(900_000);
  });
});
