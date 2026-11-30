import type { FareDate, FarePrice } from "../types";
import { EmptyState } from "@/features/shared/components/empty-state";

function money(price?: FarePrice) {
 if (!price || !Number.isFinite(price.amount)) return "—";
 try { return new Intl.NumberFormat("en-GB",{style:"currency",currency:price.currency,maximumFractionDigits:0}).format(price.amount); }
 catch { return price.currency + " " + Math.round(price.amount); }
}

export function FareDateList({ dates }: { dates: FareDate[] }) {
 if (!dates.length) return <EmptyState icon="▦" title="No date results yet" description="Choose a route and date window to see the cheapest dates returned by your provider."/>;
 const sorted = [...dates].sort((a,b) => a.departure_date.localeCompare(b.departure_date));
 const oneWayPrices = sorted.map(item => item.one_way_price ?? item.price).filter((price): price is FarePrice => Boolean(price && Number.isFinite(price.amount)));
 const cheapest = oneWayPrices.length ? Math.min(...oneWayPrices.map(price => price.amount)) : null;
 const hasReturnPrices = sorted.some(item => item.return_price);
 return <section className="section-card fare-calendar-card">
  <div className="section-card-header"><div><h2>Fare calendar</h2><p>{dates.length} departure dates · cheapest available one-way fare shown beneath each date{hasReturnPrices ? " · return totals shown where available" : ""}</p></div>
   <div className="fare-calendar-legend"><span><i className="fare-legend-oneway"/>One way</span>{hasReturnPrices && <span><i className="fare-legend-return"/>Return total</span>}</div>
  </div>
  <div className="fare-calendar-grid" role="list" aria-label="Cheapest fares by departure date">
   {sorted.map(item => {
    const oneWay = item.one_way_price ?? item.price;
    const isCheapest = cheapest !== null && oneWay?.amount === cheapest;
    const date = new Date(item.departure_date + "T12:00:00");
    return <article className={"fare-calendar-day" + (isCheapest ? " fare-calendar-day-cheapest" : "")} key={item.departure_date} role="listitem">
     <div className="fare-calendar-date">
      <span>{date.toLocaleDateString(undefined,{weekday:"short"})}</span>
      <strong>{date.toLocaleDateString(undefined,{day:"numeric",month:"short"})}</strong>
     </div>
     <div className="fare-calendar-price fare-calendar-oneway">
      <small>One way</small>
      <strong>{money(oneWay)}</strong>
     </div>
     {hasReturnPrices && <div className="fare-calendar-price fare-calendar-return">
      <small>{item.return_date ? "Return · " + new Date(item.return_date + "T12:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short"}) : "Return"}</small>
      <strong>{money(item.return_price)}</strong>
     </div>}
     {isCheapest && <span className="fare-calendar-cheapest-label">Lowest</span>}
    </article>;
   })}
  </div>
 </section>;
}
