export type Airline = {
  iata: string;
  icao: string;
  name: string;
  country: string;
  alliance: "Star Alliance" | "oneworld" | "SkyTeam" | "Independent";
  website: string;
};

export const AIRLINE_DIRECTORY: Airline[] = [
  { iata: "AC", icao: "ACA", name: "Air Canada", country: "Canada", alliance: "Star Alliance", website: "https://www.aircanada.com" },
  { iata: "AI", icao: "AIC", name: "Air India", country: "India", alliance: "Star Alliance", website: "https://www.airindia.com" },
  { iata: "A3", icao: "AEE", name: "Aegean Airlines", country: "Greece", alliance: "Star Alliance", website: "https://en.aegeanair.com" },
  { iata: "NH", icao: "ANA", name: "All Nippon Airways", country: "Japan", alliance: "Star Alliance", website: "https://www.ana.co.jp" },
  { iata: "OS", icao: "AUA", name: "Austrian Airlines", country: "Austria", alliance: "Star Alliance", website: "https://www.austrian.com" },
  { iata: "AV", icao: "AVA", name: "Avianca", country: "Colombia", alliance: "Star Alliance", website: "https://www.avianca.com" },
  { iata: "SN", icao: "BEL", name: "Brussels Airlines", country: "Belgium", alliance: "Star Alliance", website: "https://www.brusselsairlines.com" },
  { iata: "CA", icao: "CCA", name: "Air China", country: "China", alliance: "Star Alliance", website: "https://www.airchina.com" },
  { iata: "OU", icao: "CTN", name: "Croatia Airlines", country: "Croatia", alliance: "Star Alliance", website: "https://www.croatiaairlines.com" },
  { iata: "MS", icao: "MSR", name: "Egyptair", country: "Egypt", alliance: "Star Alliance", website: "https://www.egyptair.com" },
  { iata: "ET", icao: "ETH", name: "Ethiopian Airlines", country: "Ethiopia", alliance: "Star Alliance", website: "https://www.ethiopianairlines.com" },
  { iata: "BR", icao: "EVA", name: "EVA Air", country: "Taiwan", alliance: "Star Alliance", website: "https://www.evaair.com" },
  { iata: "LO", icao: "LOT", name: "LOT Polish Airlines", country: "Poland", alliance: "Star Alliance", website: "https://www.lot.com" },
  { iata: "LH", icao: "DLH", name: "Lufthansa", country: "Germany", alliance: "Star Alliance", website: "https://www.lufthansa.com" },
  { iata: "SK", icao: "SAS", name: "Scandinavian Airlines", country: "Denmark", alliance: "SkyTeam", website: "https://www.flysas.com" },
  { iata: "SQ", icao: "SIA", name: "Singapore Airlines", country: "Singapore", alliance: "Star Alliance", website: "https://www.singaporeair.com" },
  { iata: "SA", icao: "SAA", name: "South African Airways", country: "South Africa", alliance: "Star Alliance", website: "https://www.flysaa.com" },
  { iata: "LX", icao: "SWR", name: "Swiss International Air Lines", country: "Switzerland", alliance: "Star Alliance", website: "https://www.swiss.com" },
  { iata: "TG", icao: "THA", name: "Thai Airways", country: "Thailand", alliance: "Star Alliance", website: "https://www.thaiairways.com" },
  { iata: "TK", icao: "THY", name: "Turkish Airlines", country: "Türkiye", alliance: "Star Alliance", website: "https://www.turkishairlines.com" },
  { iata: "UA", icao: "UAL", name: "United Airlines", country: "United States", alliance: "Star Alliance", website: "https://www.united.com" },
  { iata: "JL", icao: "JAL", name: "Japan Airlines", country: "Japan", alliance: "oneworld", website: "https://www.jal.co.jp" },
  { iata: "AA", icao: "AAL", name: "American Airlines", country: "United States", alliance: "oneworld", website: "https://www.aa.com" },
  { iata: "BA", icao: "BAW", name: "British Airways", country: "United Kingdom", alliance: "oneworld", website: "https://www.britishairways.com" },
  { iata: "CX", icao: "CPA", name: "Cathay Pacific", country: "Hong Kong", alliance: "oneworld", website: "https://www.cathaypacific.com" },
  { iata: "AY", icao: "FIN", name: "Finnair", country: "Finland", alliance: "oneworld", website: "https://www.finnair.com" },
  { iata: "IB", icao: "IBE", name: "Iberia", country: "Spain", alliance: "oneworld", website: "https://www.iberia.com" },
  { iata: "QF", icao: "QFA", name: "Qantas", country: "Australia", alliance: "oneworld", website: "https://www.qantas.com" },
  { iata: "QR", icao: "QTR", name: "Qatar Airways", country: "Qatar", alliance: "oneworld", website: "https://www.qatarairways.com" },
  { iata: "RJ", icao: "RJA", name: "Royal Jordanian", country: "Jordan", alliance: "oneworld", website: "https://www.rj.com" },
  { iata: "FJ", icao: "FJI", name: "Fiji Airways", country: "Fiji", alliance: "oneworld", website: "https://www.fijiairways.com" },
  { iata: "AM", icao: "AMX", name: "Aeroméxico", country: "Mexico", alliance: "SkyTeam", website: "https://www.aeromexico.com" },
  { iata: "AF", icao: "AFR", name: "Air France", country: "France", alliance: "SkyTeam", website: "https://www.airfrance.com" },
  { iata: "AR", icao: "ARG", name: "Aerolineas Argentinas", country: "Argentina", alliance: "SkyTeam", website: "https://www.aerolineas.com.ar" },
  { iata: "DL", icao: "DAL", name: "Delta Air Lines", country: "United States", alliance: "SkyTeam", website: "https://www.delta.com" },
  { iata: "GA", icao: "GIA", name: "Garuda Indonesia", country: "Indonesia", alliance: "SkyTeam", website: "https://www.garuda-indonesia.com" },
  { iata: "KE", icao: "KAL", name: "Korean Air", country: "South Korea", alliance: "SkyTeam", website: "https://www.koreanair.com" },
  { iata: "KL", icao: "KLM", name: "KLM Royal Dutch Airlines", country: "Netherlands", alliance: "SkyTeam", website: "https://www.klm.com" },
  { iata: "SV", icao: "SVA", name: "Saudia", country: "Saudi Arabia", alliance: "SkyTeam", website: "https://www.saudia.com" },
  { iata: "UX", icao: "AEA", name: "Air Europa", country: "Spain", alliance: "SkyTeam", website: "https://www.aireuropa.com" },
  { iata: "VN", icao: "HVN", name: "Vietnam Airlines", country: "Vietnam", alliance: "SkyTeam", website: "https://www.vietnamairlines.com" },
  { iata: "EK", icao: "UAE", name: "Emirates", country: "United Arab Emirates", alliance: "Independent", website: "https://www.emirates.com" },
  { iata: "EY", icao: "ETD", name: "Etihad Airways", country: "United Arab Emirates", alliance: "Independent", website: "https://www.etihad.com" },
  { iata: "WY", icao: "OMA", name: "Oman Air", country: "Oman", alliance: "Independent", website: "https://www.omanair.com" },
  { iata: "FZ", icao: "FDB", name: "flydubai", country: "United Arab Emirates", alliance: "Independent", website: "https://www.flydubai.com" },
  { iata: "G9", icao: "ABY", name: "Air Arabia", country: "United Arab Emirates", alliance: "Independent", website: "https://www.airarabia.com" },
  { iata: "6E", icao: "IGO", name: "IndiGo", country: "India", alliance: "Independent", website: "https://www.goindigo.in" },
  { iata: "UL", icao: "ALK", name: "SriLankan Airlines", country: "Sri Lanka", alliance: "Independent", website: "https://www.srilankan.com" },
  { iata: "MH", icao: "MAS", name: "Malaysia Airlines", country: "Malaysia", alliance: "oneworld", website: "https://www.malaysiaairlines.com" },
  { iata: "NZ", icao: "ANZ", name: "Air New Zealand", country: "New Zealand", alliance: "Star Alliance", website: "https://www.airnewzealand.com" },
  { iata: "TP", icao: "TAP", name: "TAP Air Portugal", country: "Portugal", alliance: "Star Alliance", website: "https://www.flytap.com" },
  { iata: "EI", icao: "EIN", name: "Aer Lingus", country: "Ireland", alliance: "Independent", website: "https://www.aerlingus.com" },
  { iata: "FR", icao: "RYR", name: "Ryanair", country: "Ireland", alliance: "Independent", website: "https://www.ryanair.com" },
  { iata: "U2", icao: "EZY", name: "easyJet", country: "United Kingdom", alliance: "Independent", website: "https://www.easyjet.com" },
  { iata: "W6", icao: "WZZ", name: "Wizz Air", country: "Hungary", alliance: "Independent", website: "https://www.wizzair.com" },
  { iata: "HV", icao: "TRA", name: "Transavia", country: "Netherlands", alliance: "Independent", website: "https://www.transavia.com" },
  { iata: "PC", icao: "PGT", name: "Pegasus Airlines", country: "Türkiye", alliance: "Independent", website: "https://www.flypgs.com" },
  { iata: "J9", icao: "JZR", name: "Jazeera Airways", country: "Kuwait", alliance: "Independent", website: "https://www.jazeeraairways.com" },
  { iata: "BG", icao: "BBC", name: "Biman Bangladesh Airlines", country: "Bangladesh", alliance: "Independent", website: "https://www.biman-airlines.com" },
  { iata: "RA", icao: "RNA", name: "Nepal Airlines", country: "Nepal", alliance: "Independent", website: "https://www.nepalairlines.com.np" },
  { iata: "H9", icao: "HIM", name: "Himalaya Airlines", country: "Nepal", alliance: "Independent", website: "https://www.himalaya-airlines.com" },
  { iata: "VJ", icao: "VJC", name: "VietJet Air", country: "Vietnam", alliance: "Independent", website: "https://www.vietjetair.com" },
  { iata: "TR", icao: "TGW", name: "Scoot", country: "Singapore", alliance: "Independent", website: "https://www.flyscoot.com" },
  { iata: "AK", icao: "AXM", name: "AirAsia", country: "Malaysia", alliance: "Independent", website: "https://www.airasia.com" },
  { iata: "D7", icao: "XAX", name: "AirAsia X", country: "Malaysia", alliance: "Independent", website: "https://www.airasia.com" },
  { iata: "B6", icao: "JBU", name: "JetBlue", country: "United States", alliance: "Independent", website: "https://www.jetblue.com" },
  { iata: "WN", icao: "SWA", name: "Southwest Airlines", country: "United States", alliance: "Independent", website: "https://www.southwest.com" },
  { iata: "AS", icao: "ASA", name: "Alaska Airlines", country: "United States", alliance: "oneworld", website: "https://www.alaskaair.com" },
  { iata: "WS", icao: "WJA", name: "WestJet", country: "Canada", alliance: "Independent", website: "https://www.westjet.com" },
  { iata: "LA", icao: "LAN", name: "LATAM Airlines", country: "Chile", alliance: "Independent", website: "https://www.latamairlines.com" },
  { iata: "CM", icao: "CMP", name: "Copa Airlines", country: "Panama", alliance: "Star Alliance", website: "https://www.copaair.com" },
  { iata: "IX", icao: "AXB", name: "Air India Express", country: "India", alliance: "Independent", website: "https://www.airindiaexpress.com" },
  { iata: "5J", icao: "CEB", name: "Cebu Pacific", country: "Philippines", alliance: "Independent", website: "https://www.cebupacificair.com" },
  { iata: "PR", icao: "PAL", name: "Philippine Airlines", country: "Philippines", alliance: "Independent", website: "https://www.philippineairlines.com" },
  { iata: "MU", icao: "CES", name: "China Eastern Airlines", country: "China", alliance: "SkyTeam", website: "https://www.ceair.com" },
  { iata: "CZ", icao: "CSN", name: "China Southern Airlines", country: "China", alliance: "Independent", website: "https://www.csair.com" },
  { iata: "CI", icao: "CAL", name: "China Airlines", country: "Taiwan", alliance: "SkyTeam", website: "https://www.china-airlines.com" },
  { iata: "KQ", icao: "KQA", name: "Kenya Airways", country: "Kenya", alliance: "SkyTeam", website: "https://www.kenya-airways.com" },
  { iata: "AT", icao: "RAM", name: "Royal Air Maroc", country: "Morocco", alliance: "oneworld", website: "https://www.royalairmaroc.com" },
  { iata: "KC", icao: "KZR", name: "Air Astana", country: "Kazakhstan", alliance: "Independent", website: "https://airastana.com" },
  { iata: "XY", icao: "KNE", name: "flynas", country: "Saudi Arabia", alliance: "Independent", website: "https://www.flynas.com" },
  { iata: "AZ", icao: "ITY", name: "ITA Airways", country: "Italy", alliance: "Independent", website: "https://www.ita-airways.com" },
  { iata: "JQ", icao: "JST", name: "Jetstar Airways", country: "Australia", alliance: "Independent", website: "https://www.jetstar.com" },
  { iata: "ID", icao: "BTK", name: "Batik Air", country: "Indonesia", alliance: "Independent", website: "https://www.batikair.com" },
  { iata: "BI", icao: "RBA", name: "Royal Brunei Airlines", country: "Brunei", alliance: "Independent", website: "https://www.flyroyalbrunei.com" },
  { iata: "MK", icao: "MAU", name: "Air Mauritius", country: "Mauritius", alliance: "Independent", website: "https://www.airmauritius.com" },
  { iata: "BT", icao: "BTI", name: "airBaltic", country: "Latvia", alliance: "Independent", website: "https://www.airbaltic.com" },
  { iata: "JU", icao: "ASL", name: "Air Serbia", country: "Serbia", alliance: "Independent", website: "https://www.airserbia.com" },
  { iata: "DE", icao: "CFG", name: "Condor", country: "Germany", alliance: "Independent", website: "https://www.condor.com" },
  { iata: "EW", icao: "EWG", name: "Eurowings", country: "Germany", alliance: "Independent", website: "https://www.eurowings.com" },
  { iata: "DY", icao: "NOZ", name: "Norwegian", country: "Norway", alliance: "Independent", website: "https://www.norwegian.com" }
];

export const AIRLINE_COUNTRIES = [...new Set(AIRLINE_DIRECTORY.map(airline => airline.country))].sort((a, b) => a.localeCompare(b));

const normalise = (value: string) => value.trim().toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function findAirlines(query = "", options: { country?: string; alliance?: Airline["alliance"] | "All"; limit?: number } = {}): Airline[] {
  const term = normalise(query);
  const country = options.country ? normalise(options.country) : "";
  return AIRLINE_DIRECTORY.filter(airline => {
    const matchesText = !term || [airline.iata, airline.icao, airline.name, airline.country].some(value => normalise(value).includes(term));
    const matchesCountry = !country || normalise(airline.country) === country;
    const matchesAlliance = !options.alliance || options.alliance === "All" || airline.alliance === options.alliance;
    return matchesText && matchesCountry && matchesAlliance;
  }).slice(0, Math.max(1, Math.min(200, options.limit ?? 100)));
}

export function getAirline(code: string): Airline | undefined {
  const normalised = code.trim().toUpperCase();
  return AIRLINE_DIRECTORY.find(airline => airline.iata === normalised || airline.icao === normalised);
}
