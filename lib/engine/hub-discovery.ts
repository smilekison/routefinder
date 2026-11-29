export type HubAirport = { code: string; name: string; latitude: number; longitude: number };

export const GLOBAL_HUB_AIRPORTS: HubAirport[] = [
  { code: "IST", name: "Istanbul", latitude: 41.2753, longitude: 28.7519 },
  { code: "SAW", name: "Istanbul Sabiha Gokcen", latitude: 40.8986, longitude: 29.3092 },
  { code: "DOH", name: "Doha", latitude: 25.2731, longitude: 51.6081 },
  { code: "DXB", name: "Dubai", latitude: 25.2532, longitude: 55.3657 },
  { code: "AUH", name: "Abu Dhabi", latitude: 24.433, longitude: 54.6511 },
  { code: "MCT", name: "Muscat", latitude: 23.5933, longitude: 58.2844 },
  { code: "BAH", name: "Bahrain", latitude: 26.2708, longitude: 50.6336 },
  { code: "KWI", name: "Kuwait City", latitude: 29.2266, longitude: 47.9689 },
  { code: "RUH", name: "Riyadh", latitude: 24.9576, longitude: 46.6988 },
  { code: "JED", name: "Jeddah", latitude: 21.6796, longitude: 39.1565 },
  { code: "CAI", name: "Cairo", latitude: 30.1219, longitude: 31.4056 },
  { code: "ADD", name: "Addis Ababa", latitude: 8.9779, longitude: 38.7993 },
  { code: "NBO", name: "Nairobi", latitude: -1.3192, longitude: 36.9278 },
  { code: "DEL", name: "New Delhi", latitude: 28.5562, longitude: 77.1 },
  { code: "BOM", name: "Mumbai", latitude: 19.0896, longitude: 72.8656 },
  { code: "BLR", name: "Bengaluru", latitude: 13.1986, longitude: 77.7066 },
  { code: "CMB", name: "Colombo", latitude: 7.1808, longitude: 79.8841 },
  { code: "BKK", name: "Bangkok", latitude: 13.69, longitude: 100.7501 },
  { code: "SIN", name: "Singapore", latitude: 1.3644, longitude: 103.9915 },
  { code: "KUL", name: "Kuala Lumpur", latitude: 2.7456, longitude: 101.7099 },
  { code: "HKG", name: "Hong Kong", latitude: 22.308, longitude: 113.9185 },
  { code: "ICN", name: "Seoul Incheon", latitude: 37.4602, longitude: 126.4407 },
  { code: "NRT", name: "Tokyo Narita", latitude: 35.772, longitude: 140.3929 },
  { code: "TPE", name: "Taipei", latitude: 25.0797, longitude: 121.2342 },
  { code: "WAW", name: "Warsaw", latitude: 52.1657, longitude: 20.9671 },
  { code: "VIE", name: "Vienna", latitude: 48.1103, longitude: 16.5697 },
  { code: "FRA", name: "Frankfurt", latitude: 50.0379, longitude: 8.5622 },
  { code: "MUC", name: "Munich", latitude: 48.3538, longitude: 11.7861 },
  { code: "AMS", name: "Amsterdam", latitude: 52.3105, longitude: 4.7683 },
  { code: "CDG", name: "Paris Charles de Gaulle", latitude: 49.0097, longitude: 2.5479 },
  { code: "LHR", name: "London Heathrow", latitude: 51.47, longitude: -0.4543 },
  { code: "MAD", name: "Madrid", latitude: 40.4983, longitude: -3.5676 },
  { code: "ZRH", name: "Zurich", latitude: 47.4581, longitude: 8.5555 },
  { code: "CPH", name: "Copenhagen", latitude: 55.6181, longitude: 12.656 },
  { code: "HEL", name: "Helsinki", latitude: 60.3172, longitude: 24.9633 },
  { code: "ARN", name: "Stockholm Arlanda", latitude: 59.6519, longitude: 17.9186 },
  { code: "OSL", name: "Oslo", latitude: 60.1939, longitude: 11.1004 },
  { code: "FCO", name: "Rome Fiumicino", latitude: 41.8003, longitude: 12.2389 },
  { code: "ATH", name: "Athens", latitude: 37.9364, longitude: 23.9445 },
  { code: "JFK", name: "New York JFK", latitude: 40.6413, longitude: -73.7781 },
  { code: "EWR", name: "Newark", latitude: 40.6895, longitude: -74.1745 },
  { code: "IAD", name: "Washington Dulles", latitude: 38.9531, longitude: -77.4565 },
  { code: "ORD", name: "Chicago O'Hare", latitude: 41.9742, longitude: -87.9073 },
  { code: "ATL", name: "Atlanta", latitude: 33.6407, longitude: -84.4277 },
  { code: "YYZ", name: "Toronto Pearson", latitude: 43.6777, longitude: -79.6248 },
  { code: "GRU", name: "Sao Paulo", latitude: -23.4356, longitude: -46.4731 },
  { code: "MEX", name: "Mexico City", latitude: 19.4361, longitude: -99.0719 },
  { code: "LAX", name: "Los Angeles", latitude: 33.9416, longitude: -118.4085 },
  { code: "SFO", name: "San Francisco", latitude: 37.6213, longitude: -122.379 }
];

const EARTH_RADIUS_KM = 6371;
function radians(value: number) { return value * Math.PI / 180; }
function distanceKm(a: Pick<HubAirport, "latitude" | "longitude">, b: Pick<HubAirport, "latitude" | "longitude">) {
  const lat1 = radians(a.latitude), lat2 = radians(b.latitude);
  const dLat = lat2 - lat1, dLon = radians(b.longitude - a.longitude);
  const haversine = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.min(1, haversine)));
}

export function selectHubCandidates(origin: string, destination: string, preferredHubs: string[] = [], limit = 30): string[] {
  const from = GLOBAL_HUB_AIRPORTS.find(airport => airport.code === origin.toUpperCase());
  const to = GLOBAL_HUB_AIRPORTS.find(airport => airport.code === destination.toUpperCase());
  const excluded = new Set([origin.toUpperCase(), destination.toUpperCase()]);
  const maximum = Math.max(1, Math.min(49, Math.floor(Number.isFinite(limit) ? limit : 18)));
  const preferred = [...new Set(preferredHubs.map(code => code.trim().toUpperCase()).filter(code => /^[A-Z]{3}$/.test(code) && !excluded.has(code)))];
  const candidates = GLOBAL_HUB_AIRPORTS.filter(airport => !excluded.has(airport.code));
  if (!from || !to) return [...preferred, ...candidates.map(airport => airport.code).filter(code => !preferred.includes(code))].slice(0, maximum);

  const directDistance = Math.max(1, distanceKm(from, to));
  const ranked = candidates.map(airport => ({
    code: airport.code,
    detour: (distanceKm(from, airport) + distanceKm(airport, to)) / directDistance,
    totalDistance: distanceKm(from, airport) + distanceKm(airport, to)
  })).sort((a, b) => a.detour - b.detour || a.totalDistance - b.totalDistance);
  const ordered = [...preferred, ...ranked.map(item => item.code).filter(code => !preferred.includes(code))];
  return ordered.slice(0, maximum);
}
