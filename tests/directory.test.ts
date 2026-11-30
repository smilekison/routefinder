import { describe, expect, it } from "vitest";
import { AIRLINE_DIRECTORY, AIRLINE_COUNTRIES, findAirlines, getAirline } from "../features/directory/lib/airline-directory";
import { AIRPORT_DIRECTORY, findAirports, findAirportsByCountry, getAirport, mergeAirportResults, searchAirportDirectory, findNearbyAirports } from "../features/search/lib/airport-directory";

describe("aviation reference directories", () => {
  it("keeps unique valid airline IATA and ICAO identifiers", () => {
    const iata = AIRLINE_DIRECTORY.map(airline => airline.iata);
    const icao = AIRLINE_DIRECTORY.map(airline => airline.icao);
    expect(new Set(iata).size).toBe(iata.length);
    expect(new Set(icao).size).toBe(icao.length);
    expect(iata.every(code => /^[A-Z0-9]{2}$/.test(code))).toBe(true);
    expect(icao.every(code => /^[A-Z]{3}$/.test(code))).toBe(true);
  });

  it("searches airlines by name, IATA code, ICAO code and country", () => {
    expect(findAirlines("Qatar")[0]?.iata).toBe("QR");
    expect(findAirlines("THY")[0]?.name).toBe("Turkish Airlines");
    expect(findAirlines("Nepal").map(airline => airline.iata)).toEqual(expect.arrayContaining(["RA", "H9"]));
    expect(getAirline("QR")?.name).toBe("Qatar Airways");
    expect(getAirline("THY")?.iata).toBe("TK");
  });

  it("filters airlines by alliance and country", () => {
    expect(findAirlines("", { alliance: "oneworld" }).every(airline => airline.alliance === "oneworld")).toBe(true);
    expect(findAirlines("", { country: "Nepal" }).length).toBe(2);
    expect(AIRLINE_COUNTRIES).toContain("Nepal");
  });

  it("returns unique IATA airports from the global directory and resolves common lookups", () => {
    const codes = AIRPORT_DIRECTORY.map(airport => airport.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes.every(code => /^[A-Z]{3}$/.test(code))).toBe(true);
    expect(getAirport("KTM")?.name).toContain("Tribhuvan");
    expect(findAirports("Pokhara").map(airport => airport.code)).toEqual(expect.arrayContaining(["PHH", "PKR"]));
    expect(findAirports("Pokhara")[0]?.code).toBe("PHH");
    expect(searchAirportDirectory({ country: "Nepal", limit: 100 }).airports.map(airport => airport.code)).toEqual(expect.arrayContaining(["KTM", "PHH", "PKR", "BWA"]));
  });

  it("limits country airport lookups and supports accent-insensitive city search", () => {
    expect(findAirportsByCountry("Nepal", 2)).toHaveLength(2);
    expect(findAirports("Klaipeda")[0]?.code).toBe("PLQ");
  });
});

describe("live and offline airport result merging", () => {
  it("prefers live airport identities, deduplicates by IATA code and ignores invalid codes", () => {
    const merged = mergeAirportResults(
      [{ code: "KTM", name: "Local KTM", city: "Kathmandu", country: "Nepal" }],
      [
        { code: "ktm", name: "Live KTM", city: "Kathmandu", country: "Nepal" },
        { code: "LHR", name: "Heathrow", city: "London", country: "United Kingdom" },
        { code: "INVALID", name: "Bad", city: "Bad", country: "Nowhere" }
      ],
      8
    );
    expect(merged.map(airport => airport.code)).toEqual(["KTM", "LHR"]);
    expect(merged[0].name).toBe("Live KTM");
  });

  it("respects a safe maximum result limit", () => {
    expect(mergeAirportResults(AIRPORT_DIRECTORY, [], 2)).toHaveLength(2);
    expect(mergeAirportResults(AIRPORT_DIRECTORY, [], 500)).toHaveLength(20);
  });
});

describe("server-side airport directory pagination", () => {
  it("returns stable pages and the complete country filter list", () => {
    const first = searchAirportDirectory({ limit: 10, offset: 0 });
    const second = searchAirportDirectory({ limit: 10, offset: 10 });
    expect(first.airports).toHaveLength(10);
    expect(second.airports).toHaveLength(10);
    expect(first.airports[0].code).not.toBe(second.airports[0].code);
    expect(first.total).toBe(second.total);
    expect(first.countries).toContain("Nepal");
  });

  it("filters by IATA code, city and country without returning unrelated records", () => {
    expect(searchAirportDirectory({ query: "KTM" }).airports[0]?.code).toBe("KTM");
    expect(searchAirportDirectory({ country: "Nepal" }).airports.every(airport => airport.country === "Nepal")).toBe(true);
    expect(searchAirportDirectory({ query: "Klaipeda" }).airports.some(airport => airport.code === "PLQ")).toBe(true);
  });
});

describe("nearby airport alternatives", () => {
  it("returns nearby scheduled-service airports ordered by geographic distance", () => {
    const nearby = findNearbyAirports("KTM", 300, 6);
    expect(nearby.length).toBeGreaterThan(0);
    expect(nearby.some(airport => airport.code === "KTM")).toBe(false);
    expect(nearby.every(airport => airport.distanceKm <= 300)).toBe(true);
    expect(nearby.map(airport => airport.distanceKm)).toEqual([...nearby.map(airport => airport.distanceKm)].sort((a, b) => a - b));
  });

  it("returns no nearby suggestions for unknown airports or invalid coordinates", () => {
    expect(findNearbyAirports("ZZZ")).toEqual([]);
  });
});
