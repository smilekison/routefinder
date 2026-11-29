import type { Airport } from "@/lib/types";
import airportData from "@/data/airports.json";

const CURATED_AIRPORTS: Airport[] = [
 {code:"KTM",name:"Tribhuvan International Airport",city:"Kathmandu",country:"Nepal"},
 {code:"PKR",name:"Pokhara International Airport",city:"Pokhara",country:"Nepal"},
 {code:"BWA",name:"Gautam Buddha International Airport",city:"Bhairahawa",country:"Nepal"},
 {code:"DEL",name:"Indira Gandhi International Airport",city:"New Delhi",country:"India"},
 {code:"BOM",name:"Chhatrapati Shivaji Maharaj International Airport",city:"Mumbai",country:"India"},
 {code:"BLR",name:"Kempegowda International Airport",city:"Bengaluru",country:"India"},
 {code:"CMB",name:"Bandaranaike International Airport",city:"Colombo",country:"Sri Lanka"},
 {code:"DOH",name:"Hamad International Airport",city:"Doha",country:"Qatar"},
 {code:"DXB",name:"Dubai International Airport",city:"Dubai",country:"United Arab Emirates"},
 {code:"AUH",name:"Zayed International Airport",city:"Abu Dhabi",country:"United Arab Emirates"},
 {code:"IST",name:"Istanbul Airport",city:"Istanbul",country:"Türkiye"},
 {code:"SAW",name:"Istanbul Sabiha Gökçen International Airport",city:"Istanbul",country:"Türkiye"},
 {code:"MCT",name:"Muscat International Airport",city:"Muscat",country:"Oman"},
 {code:"BAH",name:"Bahrain International Airport",city:"Manama",country:"Bahrain"},
 {code:"KWI",name:"Kuwait International Airport",city:"Kuwait City",country:"Kuwait"},
 {code:"RUH",name:"King Khalid International Airport",city:"Riyadh",country:"Saudi Arabia"},
 {code:"JED",name:"King Abdulaziz International Airport",city:"Jeddah",country:"Saudi Arabia"},
 {code:"CAI",name:"Cairo International Airport",city:"Cairo",country:"Egypt"},
 {code:"ADD",name:"Bole International Airport",city:"Addis Ababa",country:"Ethiopia"},
 {code:"NBO",name:"Jomo Kenyatta International Airport",city:"Nairobi",country:"Kenya"},
 {code:"BKK",name:"Suvarnabhumi Airport",city:"Bangkok",country:"Thailand"},
 {code:"SIN",name:"Singapore Changi Airport",city:"Singapore",country:"Singapore"},
 {code:"KUL",name:"Kuala Lumpur International Airport",city:"Kuala Lumpur",country:"Malaysia"},
 {code:"HKG",name:"Hong Kong International Airport",city:"Hong Kong",country:"Hong Kong"},
 {code:"ICN",name:"Incheon International Airport",city:"Seoul",country:"South Korea"},
 {code:"NRT",name:"Narita International Airport",city:"Tokyo",country:"Japan"},
 {code:"TPE",name:"Taiwan Taoyuan International Airport",city:"Taipei",country:"Taiwan"},
 {code:"WAW",name:"Warsaw Chopin Airport",city:"Warsaw",country:"Poland"},
 {code:"VIE",name:"Vienna International Airport",city:"Vienna",country:"Austria"},
 {code:"FRA",name:"Frankfurt Airport",city:"Frankfurt",country:"Germany"},
 {code:"MUC",name:"Munich Airport",city:"Munich",country:"Germany"},
 {code:"AMS",name:"Amsterdam Airport Schiphol",city:"Amsterdam",country:"Netherlands"},
 {code:"CDG",name:"Charles de Gaulle Airport",city:"Paris",country:"France"},
 {code:"LHR",name:"Heathrow Airport",city:"London",country:"United Kingdom"},
 {code:"MAD",name:"Adolfo Suárez Madrid–Barajas Airport",city:"Madrid",country:"Spain"},
 {code:"ZRH",name:"Zurich Airport",city:"Zurich",country:"Switzerland"},
 {code:"CPH",name:"Copenhagen Airport",city:"Copenhagen",country:"Denmark"},
 {code:"HEL",name:"Helsinki Airport",city:"Helsinki",country:"Finland"},
 {code:"ARN",name:"Stockholm Arlanda Airport",city:"Stockholm",country:"Sweden"},
 {code:"OSL",name:"Oslo Airport",city:"Oslo",country:"Norway"},
 {code:"FCO",name:"Leonardo da Vinci–Fiumicino Airport",city:"Rome",country:"Italy"},
 {code:"ATH",name:"Athens International Airport",city:"Athens",country:"Greece"},
 {code:"VNO",name:"Vilnius International Airport",city:"Vilnius",country:"Lithuania"},
 {code:"PLQ",name:"Palanga International Airport",city:"Klaipėda",country:"Lithuania"},
 {code:"RIX",name:"Riga International Airport",city:"Riga",country:"Latvia"},
 {code:"TLL",name:"Lennart Meri Tallinn Airport",city:"Tallinn",country:"Estonia"},
 {code:"JFK",name:"John F. Kennedy International Airport",city:"New York",country:"United States"},
 {code:"EWR",name:"Newark Liberty International Airport",city:"Newark",country:"United States"},
 {code:"IAD",name:"Washington Dulles International Airport",city:"Washington, D.C.",country:"United States"},
 {code:"ORD",name:"O'Hare International Airport",city:"Chicago",country:"United States"},
 {code:"ATL",name:"Hartsfield–Jackson Atlanta International Airport",city:"Atlanta",country:"United States"},
 {code:"YYZ",name:"Toronto Pearson International Airport",city:"Toronto",country:"Canada"},
 {code:"GRU",name:"São Paulo/Guarulhos International Airport",city:"São Paulo",country:"Brazil"},
 {code:"MEX",name:"Mexico City International Airport",city:"Mexico City",country:"Mexico"},
 {code:"LAX",name:"Los Angeles International Airport",city:"Los Angeles",country:"United States"},
 {code:"SFO",name:"San Francisco International Airport",city:"San Francisco",country:"United States"},

 {code:"BIR",name:"Biratnagar Airport",city:"Biratnagar",country:"Nepal"},
 {code:"MAA",name:"Chennai International Airport",city:"Chennai",country:"India"},
 {code:"HYD",name:"Rajiv Gandhi International Airport",city:"Hyderabad",country:"India"},
 {code:"CCU",name:"Netaji Subhas Chandra Bose International Airport",city:"Kolkata",country:"India"},
 {code:"MNL",name:"Ninoy Aquino International Airport",city:"Manila",country:"Philippines"},
 {code:"HAN",name:"Noi Bai International Airport",city:"Hanoi",country:"Vietnam"},
 {code:"SGN",name:"Tan Son Nhat International Airport",city:"Ho Chi Minh City",country:"Vietnam"},
 {code:"CGK",name:"Soekarno–Hatta International Airport",city:"Jakarta",country:"Indonesia"},
 {code:"DPS",name:"I Gusti Ngurah Rai International Airport",city:"Denpasar, Bali",country:"Indonesia"},
 {code:"PVG",name:"Shanghai Pudong International Airport",city:"Shanghai",country:"China"},
 {code:"PEK",name:"Beijing Capital International Airport",city:"Beijing",country:"China"},
 {code:"KIX",name:"Kansai International Airport",city:"Osaka",country:"Japan"},
 {code:"BRU",name:"Brussels Airport",city:"Brussels",country:"Belgium"},
 {code:"DUB",name:"Dublin Airport",city:"Dublin",country:"Ireland"},
 {code:"LIS",name:"Humberto Delgado Airport",city:"Lisbon",country:"Portugal"},
 {code:"BCN",name:"Josep Tarradellas Barcelona–El Prat Airport",city:"Barcelona",country:"Spain"},
 {code:"MXP",name:"Milan Malpensa Airport",city:"Milan",country:"Italy"},
 {code:"CMN",name:"Mohammed V International Airport",city:"Casablanca",country:"Morocco"},
 {code:"LOS",name:"Murtala Muhammed International Airport",city:"Lagos",country:"Nigeria"},
 {code:"JNB",name:"O. R. Tambo International Airport",city:"Johannesburg",country:"South Africa"},
 {code:"CPT",name:"Cape Town International Airport",city:"Cape Town",country:"South Africa"},
 {code:"BOS",name:"Boston Logan International Airport",city:"Boston",country:"United States"},
 {code:"MIA",name:"Miami International Airport",city:"Miami",country:"United States"},
 {code:"SEA",name:"Seattle–Tacoma International Airport",city:"Seattle",country:"United States"},
 {code:"YVR",name:"Vancouver International Airport",city:"Vancouver",country:"Canada"},
 {code:"YUL",name:"Montréal–Trudeau International Airport",city:"Montreal",country:"Canada"},
 {code:"SYD",name:"Sydney Kingsford Smith Airport",city:"Sydney",country:"Australia"},
 {code:"MEL",name:"Melbourne Airport",city:"Melbourne",country:"Australia"},
 {code:"AKL",name:"Auckland Airport",city:"Auckland",country:"New Zealand"},
];

const GENERATED_AIRPORTS = Array.isArray(airportData.airports) ? airportData.airports as Airport[] : [];
const airportIndex = new Map<string, Airport>();
for (const airport of [...GENERATED_AIRPORTS, ...CURATED_AIRPORTS]) airportIndex.set(airport.code, airport);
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
