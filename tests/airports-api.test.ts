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
