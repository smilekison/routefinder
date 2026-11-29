import type { SearchRequest } from "@/lib/types";
export function SearchSummary({ request }: { request: SearchRequest }) {
 return <div className="search-summary"><div><span>FROM</span><strong>{request.origins.join(" · ")}</strong></div><span className="summary-arrow">→</span><div><span>TO</span><strong>{request.destination}</strong></div><div><span>DEPARTURE</span><strong>{request.departureDate}</strong></div><div><span>TRAVELLERS</span><strong>{request.adults} adult{request.adults === 1 ? "" : "s"}</strong></div></div>;
}
