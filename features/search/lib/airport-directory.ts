import type { Airport } from "@/lib/types";

export const AIRPORT_DIRECTORY: Airport[] = [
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
 {code:"SFO",name:"San Francisco International Airport",city:"San Francisco",country:"United States"}
];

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
