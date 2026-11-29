import type { Airport } from "@/lib/types";
import airportData from "@/data/airports.json";
import { AIRPORT_SEED } from "@/features/search/lib/airport-seed";



const GENERATED_AIRPORTS = Array.isArray(airportData.airports) ? airportData.airports as Airport[] : [];
const normalise = (value: string) => value.trim().toLocaleLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
const airportIndex = new Map<string, Airport>();

/**
 * Curated airport identities are authoritative for user-facing names, city,
 * country and IATA code. Generated records enrich matching airports with
 * coordinates and metadata without replacing the curated identity.
 */
for (const airport of AIRPORT_SEED) airportIndex.set(airport.code, { ...airport });
for (const airport of GENERATED_AIRPORTS) {
 const existing = airportIndex.get(airport.code);
 airportIndex.set(airport.code, existing
  ? {
      ...airport,
      ...existing,
      ...(typeof airport.latitude === "number" ? { latitude: airport.latitude } : {}),
      ...(typeof airport.longitude === "number" ? { longitude: airport.longitude } : {}),
      ...(airport.icao ? { icao: airport.icao } : {}),
      ...(airport.size ? { size: airport.size } : {}),
      ...(airport.scheduledFlights !== undefined ? { scheduledFlights: airport.scheduledFlights } : {})
    }
  : airport);
}
const canonicalSeedByCity = new Map(AIRPORT_SEED.map(airport => [normalise(airport.city) + "|" + normalise(airport.country), airport.code]));
const canonicalSeedByAirportIdentity = new Map(AIRPORT_SEED.flatMap(airport => {
 const key = normalise(airport.name) + "|" + normalise(airport.country);
 return [[key, airport.code] as const];
}));
for (const airport of [...airportIndex.values()]) {
 const canonical = canonicalSeedByCity.get(normalise(airport.city) + "|" + normalise(airport.country))
  ?? canonicalSeedByAirportIdentity.get(normalise(airport.name) + "|" + normalise(airport.country));
 if (canonical && canonical !== airport.code && !AIRPORT_SEED.some(seed => seed.code === airport.code)) airportIndex.delete(airport.code);
}
export const AIRPORT_DIRECTORY: Airport[] = [...airportIndex.values()];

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
 const matches = AIRPORT_DIRECTORY.filter(airport =>
  [airport.code, airport.name, airport.city, airport.country].some(value => normalise(value).includes(term))
 );
 // Include curated city/airport aliases for cities whose airport is physically
 // outside the city (for example PLQ serving Klaipėda).
 const curatedMatches = AIRPORT_SEED.filter(airport =>
  [airport.code, airport.name, airport.city, airport.country].some(value => normalise(value).includes(term))
 );
 const merged = new Map<string, Airport>();
 for (const airport of [...curatedMatches, ...matches]) merged.set(airport.code, { ...matches.find(item => item.code === airport.code), ...airport });
 return [...merged.values()].slice(0, Math.max(1, Math.min(20, limit)));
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

const EARTH_RADIUS_KM = 6371;
function toRadians(value: number) { return value * Math.PI / 180; }
function airportDistanceKm(a: Airport, b: Airport): number {
 const latitudeDelta = toRadians((b.latitude ?? 0) - (a.latitude ?? 0));
 const longitudeDelta = toRadians((b.longitude ?? 0) - (a.longitude ?? 0));
 const latitudeA = toRadians(a.latitude ?? 0);
 const latitudeB = toRadians(b.latitude ?? 0);
 const haversine = Math.sin(latitudeDelta / 2) ** 2 + Math.cos(latitudeA) * Math.cos(latitudeB) * Math.sin(longitudeDelta / 2) ** 2;
 return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.min(1, haversine)));
}

export function findNearbyAirports(code: string, radiusKm = 250, limit = 5): Array<Airport & { distanceKm: number }> {
 const origin = getAirport(code);
 if (!origin || typeof origin.latitude !== "number" || typeof origin.longitude !== "number") return [];
 const radius = Math.max(25, Math.min(1000, Number.isFinite(radiusKm) ? radiusKm : 250));
 const maximum = Math.max(1, Math.min(10, Math.floor(limit) || 5));
 return AIRPORT_DIRECTORY
  .filter(airport => airport.code !== origin.code && typeof airport.latitude === "number" && typeof airport.longitude === "number")
  .map(airport => ({ ...airport, distanceKm: Math.round(airportDistanceKm(origin, airport)) }))
  .filter(airport => airport.distanceKm <= radius)
  .sort((a, b) => a.distanceKm - b.distanceKm)
  .slice(0, maximum);
}
