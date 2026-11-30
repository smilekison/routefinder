import { describe, expect, it } from "vitest";
import { GET } from "../app/api/airports/route";

describe("GET /api/airports directory mode", () => {
  it("serves the first directory page without a search query", async () => {
    const response = await GET(new Request("http://localhost/api/airports?mode=directory&limit=10"));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.airports).toHaveLength(10);
    expect(body.total).toBeGreaterThanOrEqual(80);
    expect(body.countries).toContain("Nepal");
  });

  it("paginates and filters airport records", async () => {
    const response = await GET(new Request("http://localhost/api/airports?mode=directory&country=Nepal&limit=2&offset=1"));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.airports).toHaveLength(2);
    expect(body.airports.every((airport: { country: string }) => airport.country === "Nepal")).toBe(true);
  });

  it("rejects invalid pagination values", async () => {
    const response = await GET(new Request("http://localhost/api/airports?mode=directory&offset=NaN"));
    expect(response.status).toBe(400);
  });
});

describe("GET /api/airports identity lookup mode", () => {
  it("returns full airport identities for route card IATA codes", async () => {
    const response = await GET(new Request("http://localhost/api/airports?mode=lookup&codes=KTM,PLQ"));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.airports.map((airport: { code: string }) => airport.code)).toEqual(["KTM", "PLQ"]);
    expect(body.airports[0].name).toContain("Tribhuvan");
  });

  it("rejects malformed and oversized lookup requests", async () => {
    const invalid = await GET(new Request("http://localhost/api/airports?mode=lookup&codes=KATHMANDU"));
    expect(invalid.status).toBe(400);
    const oversized = await GET(new Request("http://localhost/api/airports?mode=lookup&codes=" + Array.from({length:51}, () => "KTM").join(",")));
    expect(oversized.status).toBe(400);
  });
});

describe("GET /api/airports nearby mode", () => {
  it("returns nearby alternatives with distance metadata", async () => {
    const response = await GET(new Request("http://localhost/api/airports?mode=nearby&code=KTM&radiusKm=300&limit=6"));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.origin).toBe("KTM");
    expect(body.airports.length).toBeGreaterThan(0);
    expect(body.airports.every((airport: { distanceKm: number }) => typeof airport.distanceKm === "number")).toBe(true);
  });

  it("validates nearby airport lookup parameters", async () => {
    const response = await GET(new Request("http://localhost/api/airports?mode=nearby&code=KATHMANDU"));
    expect(response.status).toBe(400);
  });
});
