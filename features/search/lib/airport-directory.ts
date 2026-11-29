import type { Airport } from "@/lib/types";
import airportData from "@/data/airports.json";
import { AIRPORT_SEED } from "@/features/search/lib/airport-seed";



const GENERATED_AIRPORTS = Array.isArray(airportData.airports) ? airportData.airports as Airport[] : [];
const airportIndex = new Map<string, Airport>();
for (const airport of [...GENERATED_AIRPORTS, ...AIRPORT_SEED]) airportIndex.set(airport.code, airport);
export const AIRPORT_DIRECTORY: Airport[] = [...airportIndex.values()];

const normalise = (value: string) => value.trim().toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export const AIRPORT_COUNTRIES = [...new Set(AIRPORT_DIRECTORY.map(airport => airport.country))].sort((a,b) => a.localeCompare(b));

export function getAirport(code: string): Airport | undefined {
 return AIRPORT_DIRECTORY.find(airport => airport.code === code.trim().toUpperCase());
}

export function formatAirport(code: string): string {
 const airport = getAirport(code);
 return airport ? airport.city + " — " + airport.name + ", " + airport.country + " (" + airport.code + ")" : code.toUpperCase();
}

export function findAirportsByCountry(country: string, limit = 5): Airport[] {
 const key = normalise(country);
 if (!key) return [];
 return AIRPORT_DIRECTORY.filter(airport => normalise(airport.country) === key).slice(0, Math.max(1, Math.min(8, limit)));
}

export function findAirports(query: string, limit = 8): Airport[] {
 const term = normalise(query);
 if (!term) return [];
 return AIRPORT_DIRECTORY.filter(airport => [airport.code, airport.name, airport.city, airport.country].some(value => normalise(value).includes(term))).slice(0, Math.max(1, Math.min(20, limit)));
}

/** Merge live provider suggestions with the offline catalogue, preferring live identity fields. */
export function mergeAirportResults(local: Airport[], remote: Airport[], limit = 8): Airport[] {
 const merged = new Map<string, Airport>();
 for (const airport of [...remote, ...local]) {
  const code = airport.code.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(code)) continue;
  if (!merged.has(code)) merged.set(code, { ...airport, code });
 }
 return [...merged.values()].slice(0, Math.max(1, Math.min(20, Math.floor(limit) || 8)));
}

export function searchAirportDirectory(options: { query?: string; country?: string; offset?: number; limit?: number } = {}) {
 const term = normalise(options.query ?? "");
 const country = normalise(options.country ?? "");
 const offset = Math.max(0, Math.min(50_000, Math.floor(options.offset ?? 0)));
 const limit = Math.max(1, Math.min(100, Math.floor(options.limit ?? 50)));
 const filtered = AIRPORT_DIRECTORY.filter(airport => {
  const matchesCountry = !country || normalise(airport.country) === country;
  const matchesQuery = !term || [airport.code, airport.icao ?? "", airport.name, airport.city, airport.country].some(value => normalise(value).includes(term));
  return matchesCountry && matchesQuery;
 }).sort((a, b) => a.city.localeCompare(b.city) || a.code.localeCompare(b.code));
 return { airports: filtered.slice(offset, offset + limit), total: filtered.length, offset, limit, countries: AIRPORT_COUNTRIES };
}

export function findAirportsByCodes(codes: string[]): Airport[] {
 const requested = [...new Set(codes.map(code => code.trim().toUpperCase()).filter(code => /^[A-Z]{3}$/.test(code)))].slice(0, 50);
 const byCode = new Map(AIRPORT_DIRECTORY.map(airport => [airport.code, airport]));
 return requested.flatMap(code => {
  const airport = byCode.get(code);
  return airport ? [airport] : [];
 });
}
