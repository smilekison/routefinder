import type { SearchRequest } from "@/lib/types";
import { formatAirport } from "@/features/search/lib/airport-directory";
export function SearchSummary({ request }: { request: SearchRequest }) {
 const multiCity = request.multiCityLegs ?? [];
 const destinations = request.destinationAirports?.length ? request.destinationAirports : [request.destination];
 if (request.tripType === "multi_city") return <div className="search-summary multi-city-summary">
  {multiCity.map((leg,index)=><div key={index}><span>FLIGHT {index+1} · {leg.departureDate}</span><strong>{formatAirport(leg.origin)} → {formatAirport(leg.destination)}</strong></div>)}
  <div><span>TRAVELLERS</span><strong>{request.adults} adult{request.adults===1?"":"s"}</strong></div>
 </div>;
 return <div className="search-summary">
  <div><span>FROM</span><strong>{request.origins.map(formatAirport).join(" · ")}</strong></div>
  <span className="summary-arrow">→</span>
  <div><span>TO</span><strong>{destinations.map(formatAirport).join(" · ")}</strong></div>
  <div><span>DEPARTURE</span><strong>{request.departureDate}</strong></div>
  {request.tripType==="round_trip" && request.returnDate && <div><span>RETURN</span><strong>{request.returnDate}</strong></div>}
  <div><span>TRAVELLERS</span><strong>{request.adults} adult{request.adults===1?"":"s"}</strong></div>
 </div>;
}
