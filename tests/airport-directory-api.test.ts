import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/airports/route";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("airport autocomplete quota protection", () => {
  it("returns local autocomplete results without calling the live provider by default", async () => {
    vi.stubEnv("ENABLE_LIVE_AIRPORT_AUTOCOMPLETE", "false");
    const response = await GET(new Request("http://localhost/api/airports?q=Kathmandu"));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.source).toBe("local-directory");
    expect(body.airports.some((airport: { code: string }) => airport.code === "KTM")).toBe(true);
  });

  it("keeps airport identity lookups local", async () => {
    const response = await GET(new Request("http://localhost/api/airports?mode=lookup&codes=KTM,PLQ"));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.airports.map((airport: { code: string }) => airport.code)).toEqual(["KTM", "PLQ"]);
  });

  it("keeps directory pages local and cacheable", async () => {
    const response = await GET(new Request("http://localhost/api/airports?mode=directory&limit=1"));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.airports).toHaveLength(1);
    expect(response.headers.get("Cache-Control")).toContain("max-age=300");
  });
});
