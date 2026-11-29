import { describe, expect, it } from "vitest";
import { AIRLINE_DIRECTORY, AIRLINE_COUNTRIES, findAirlines, getAirline } from "../features/directory/lib/airline-directory";
import { AIRPORT_DIRECTORY, findAirports, findAirportsByCountry, getAirport } from "../features/search/lib/airport-directory";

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

  it("returns only IATA airports in the curated directory and resolves common lookups", () => {
    const codes = AIRPORT_DIRECTORY.map(airport => airport.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes.every(code => /^[A-Z]{3}$/.test(code))).toBe(true);
    expect(getAirport("KTM")?.name).toContain("Tribhuvan");
    expect(findAirports("Pokhara")[0]?.code).toBe("PKR");
    expect(findAirportsByCountry("Nepal").map(airport => airport.code)).toEqual(expect.arrayContaining(["KTM", "PKR", "BWA"]));
  });

  it("limits country airport lookups and supports accent-insensitive city search", () => {
    expect(findAirportsByCountry("Nepal", 2)).toHaveLength(2);
    expect(findAirports("Klaipeda")[0]?.code).toBe("PLQ");
  });
});
