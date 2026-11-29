import type { RouteOption } from "@/lib/types";

export function TicketBreakdown({ route, airportLabel }: { route: RouteOption; airportLabel: (code: string) => string }) {
 if (!route.selfTransfer) return null;
 const groups = route.ticketGroups ?? [];
 if (!groups.length) return <section className="ticket-breakdown ticket-breakdown-unknown" aria-label="Ticket breakdown">
  <div className="ticket-breakdown-heading"><strong>Separate-ticket journey</strong><span>Ticket details unavailable</span></div>
  <p>Route data does not identify which flight segments belong to each booking. Do not assume this is one protected ticket; confirm each booking with the seller.</p>
 </section>;
 return <section className="ticket-breakdown" aria-label="Separate ticket breakdown">
  <div className="ticket-breakdown-heading"><strong>{groups.length} separate {groups.length === 1 ? "ticket" : "tickets"}</strong><span>Each numbered group is a separate booking</span></div>
  <div className="ticket-group-list">
   {groups.map((group, groupIndex) => {
    const segments = group.segmentIndexes.map(index => route.segments[index]).filter(Boolean);
    const first = segments[0], last = segments.at(-1);
    return <article className="ticket-group" key={group.id}>
     <div className="ticket-group-heading"><span className="ticket-number">TICKET {groupIndex + 1}</span><strong>{first && last ? airportLabel(first.from) + " → " + airportLabel(last.to) : "Flight booking " + (groupIndex + 1)}</strong><span className="ticket-independent-label">Book separately</span></div>
     <ol className="ticket-segments">{segments.map((segment,index)=><li key={group.segmentIndexes[index]}>{airportLabel(segment.from)} <span>→</span> {airportLabel(segment.to)} <small>{segment.carrier} {segment.flightNumber ?? ""}</small></li>)}</ol>
    </article>;
   })}
  </div>
  <p className="ticket-breakdown-note">These tickets are not linked or protected together. If an earlier flight is delayed or cancelled, the next airline may not rebook you. Check in separately and confirm baggage collection, immigration and transit requirements.</p>
 </section>;
}
