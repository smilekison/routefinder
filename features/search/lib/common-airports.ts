import type { Airport } from "@/lib/types";
export const COMMON_AIRPORTS: Airport[] = [
 {code:"KTM",name:"Tribhuvan International Airport",city:"Kathmandu",country:"Nepal"},
 {code:"PKR",name:"Pokhara International Airport",city:"Pokhara",country:"Nepal"},
 {code:"BWA",name:"Gautam Buddha International Airport",city:"Bhairahawa",country:"Nepal"},
 {code:"DEL",name:"Indira Gandhi International Airport",city:"New Delhi",country:"India"},
 {code:"BOM",name:"Chhatrapati Shivaji Maharaj International Airport",city:"Mumbai",country:"India"},
 {code:"DOH",name:"Hamad International Airport",city:"Doha",country:"Qatar"},
 {code:"DXB",name:"Dubai International Airport",city:"Dubai",country:"United Arab Emirates"},
 {code:"AUH",name:"Zayed International Airport",city:"Abu Dhabi",country:"United Arab Emirates"},
 {code:"IST",name:"Istanbul Airport",city:"Istanbul",country:"Türkiye"},
 {code:"SAW",name:"Sabiha Gökçen International Airport",city:"Istanbul",country:"Türkiye"},
 {code:"VNO",name:"Vilnius International Airport",city:"Vilnius",country:"Lithuania"},
 {code:"PLQ",name:"Palanga International Airport",city:"Klaipėda",country:"Lithuania"},
 {code:"RIX",name:"Riga International Airport",city:"Riga",country:"Latvia"},
 {code:"TLL",name:"Lennart Meri Tallinn Airport",city:"Tallinn",country:"Estonia"},
 {code:"WAW",name:"Warsaw Chopin Airport",city:"Warsaw",country:"Poland"},
 {code:"VIE",name:"Vienna International Airport",city:"Vienna",country:"Austria"},
 {code:"ZRH",name:"Zurich Airport",city:"Zurich",country:"Switzerland"},
 {code:"FRA",name:"Frankfurt Airport",city:"Frankfurt",country:"Germany"},
 {code:"MUC",name:"Munich Airport",city:"Munich",country:"Germany"},
 {code:"CPH",name:"Copenhagen Airport",city:"Copenhagen",country:"Denmark"},
 {code:"LHR",name:"Heathrow Airport",city:"London",country:"United Kingdom"},
 {code:"LGW",name:"Gatwick Airport",city:"London",country:"United Kingdom"},
 {code:"AMS",name:"Amsterdam Airport Schiphol",city:"Amsterdam",country:"Netherlands"},
 {code:"CDG",name:"Charles de Gaulle Airport",city:"Paris",country:"France"},
 {code:"FCO",name:"Leonardo da Vinci–Fiumicino Airport",city:"Rome",country:"Italy"},
 {code:"JFK",name:"John F. Kennedy International Airport",city:"New York",country:"United States"},
 {code:"SIN",name:"Singapore Changi Airport",city:"Singapore",country:"Singapore"},
 {code:"BKK",name:"Suvarnabhumi Airport",city:"Bangkok",country:"Thailand"},
 {code:"KUL",name:"Kuala Lumpur International Airport",city:"Kuala Lumpur",country:"Malaysia"}
];
export function findCommonAirports(query: string, limit = 8): Airport[] {
 const normalise = (value: string) => value.trim().toLocaleLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"");
 const term = normalise(query);
 if (!term) return [];
 return COMMON_AIRPORTS.filter(airport => [airport.code,airport.name,airport.city,airport.country].some(value => normalise(value).includes(term))).slice(0,limit);
}
