import type { SearchRequest } from "@/lib/types";
import { formatAirport } from "@/features/search/lib/airport-directory";
export function SearchSummary({ request }: { request: SearchRequest }) {
 const multiCity = request.multiCityLegs ?? [];
 const destinations = request.destinationAirports?.length ? request.destinationAirports : [request.destination];
 return <div className="search-summary">
  <div><span>FROM</span><strong>{request.tripType==="multi_city" ? multiCity.map(leg=>formatAirport(leg.origin)).join(" · ") : request.origins.map(formatAirport).join(" · ")}</strong></div>
  <span className="summary-arrow">→</span>
  <div><span>TO</span><strong>{request.tripType==="multi_city" ? multiCity.map(leg=>formatAirport(leg.destination)).join(" · ") : destinations.map(formatAirport).join(" · ")}</strong></div>
  <div><span>DEPARTURE</span><strong>{request.departureDate}</strong></div>
  <div><span>TRAVELLERS</span><strong>{request.adults} adult{request.adults===1?"":"s"}</strong></div>
 </div>;
}
