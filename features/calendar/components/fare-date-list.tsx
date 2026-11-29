import type { FareDate } from "../types";
import { EmptyState } from "@/features/shared/components/empty-state";
export function FareDateList({ dates }: { dates: FareDate[] }) {
 if (!dates.length) return <EmptyState icon="▦" title="No date results yet" description="Choose a route and date window to see the cheapest dates returned by your provider."/>;
 const sorted = [...dates].sort((a,b) => (a.price?.amount ?? Infinity) - (b.price?.amount ?? Infinity));
 return <section className="section-card"><div className="section-card-header"><div><h2>Fare calendar</h2><p>{dates.length} provider-reported date options</p></div></div><div className="fare-date-list">{sorted.map(item => <article className="booking-option" key={item.departure_date + (item.return_date ?? "")}><span><b>{new Date(item.departure_date + "T12:00:00").toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",year:"numeric"})}</b><small>{item.return_date ? "Return " + item.return_date : "One way"} · {item.price?.status ?? "Price estimate"}</small></span><strong>{item.price ? new Intl.NumberFormat("en-GB",{style:"currency",currency:item.price.currency}).format(item.price.amount) : "No fare"}</strong></article>)}</div></section>;
}
