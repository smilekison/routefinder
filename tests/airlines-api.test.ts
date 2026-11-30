import { describe, expect, it } from "vitest";
import { GET } from "../app/api/airlines/route";

describe("GET /api/airlines", () => {
  it("returns airline references filtered by IATA code", async () => {
    const response = GET(new Request("http://localhost/api/airlines?q=QR"));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.airlines[0].name).toBe("Qatar Airways");
    expect(body.source).toBe("RouteFinder curated reference directory");
  });

  it("supports country and alliance filters", async () => {
    const response = GET(new Request("http://localhost/api/airlines?country=Nepal&alliance=Independent"));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.airlines.map((airline: { iata: string }) => airline.iata)).toEqual(["RA", "H9"]);
  });

  it("rejects unsupported alliance filters", async () => {
    const response = GET(new Request("http://localhost/api/airlines?alliance=Unknown"));
    expect(response.status).toBe(400);
  });

  it("caps response sizes", async () => {
    const response = GET(new Request("http://localhost/api/airlines?limit=9999"));
    const body = await response.json();
    expect(body.count).toBeLessThanOrEqual(200);
  });
});
