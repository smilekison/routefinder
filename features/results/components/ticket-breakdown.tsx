import type { RouteOption, TicketGroup } from "@/lib/types";

function timeLabel(value: string) {
 const date = new Date(value);
 return Number.isNaN(date.getTime()) ? value : date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
function dateLabel(value: string) {
 const date = new Date(value);
 return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString([], { day: "numeric", month: "short" });
}
function durationLabel(from: string, to: string) {
 const minutes = Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 60000));
 if (!Number.isFinite(minutes)) return "";
 return Math.floor(minutes / 60) + "h " + (minutes % 60) + "m";
}
function shortAirportLabel(code: string, airportLabel: (code: string) => string) {
 const full = airportLabel(code);
 const city = full.split(" — ")[0];
 return city === full ? code : city + " (" + code + ")";
}

export function TicketBreakdown({ route, airportLabel }: { route: RouteOption; airportLabel: (code: string) => string }) {
 const groups: TicketGroup[] = route.ticketGroups?.length
  ? route.ticketGroups
  : route.selfTransfer
   ? []
   : [{ id: "single-booking", label: "Single booking", segmentIndexes: route.segments.map((_, index) => index) }];

 if (route.selfTransfer && !groups.length) return <section className="ticket-breakdown ticket-breakdown-unknown" aria-label="Ticket breakdown">
  <div className="ticket-breakdown-heading"><strong>Separate-ticket journey</strong><span>Booking boundaries not supplied</span></div>
  <p>The provider has not identified which flights belong to each ticket. RouteFinder will not guess. Confirm the number of bookings with the seller before paying.</p>
 </section>;

 const visibleGroups = groups.map(group => ({
  ...group,
  segments: group.segmentIndexes.flatMap(index => { const segment = route.segments[index]; return segment ? [{ segment, index }] : []; })
 })).filter(group => group.segments.length > 0);

 return <section className="ticket-breakdown" aria-label="Ticket-by-ticket flight itinerary">
  <div className="ticket-breakdown-heading">
   <strong>{route.selfTransfer ? visibleGroups.length + " separate " + (visibleGroups.length === 1 ? "ticket" : "tickets") : "Flight itinerary · one booking"}</strong>
   <span>{route.selfTransfer ? "Each ticket must be booked independently" : "Connecting flights shown under one itinerary"}</span>
  </div>
  <div className="ticket-group-list">
   {visibleGroups.map((group, groupIndex) => {
    const first = group.segments[0].segment;
    const last = group.segments[group.segments.length - 1].segment;
    const heading = shortAirportLabel(first.from, airportLabel) + " → " + shortAirportLabel(last.to, airportLabel);
    return <div className="ticket-group-wrap" key={group.id}>
     <article className="ticket-group">
      <header className="ticket-group-heading">
       <span className="ticket-number">{route.selfTransfer ? "TICKET " + (groupIndex + 1) : "ONE TICKET"}</span>
       <strong>{heading}</strong>
       <span className="ticket-independent-label">{route.selfTransfer ? "Separate booking · book separately" : "Single booking"}</span>
       <span className="ticket-group-segment-count">{group.segments.length} {group.segments.length === 1 ? "flight" : "flights"}</span>
      </header>
      <div className="ticket-flight-list">
       {group.segments.map(({ segment, index }, segmentIndex) => <div className="ticket-flight" key={index}>
        <div className="ticket-airline">
         <strong>{segment.carrier}</strong>
         <small>{segment.flightNumber ?? "Flight details"}</small>
        </div>
        <div className="ticket-flight-endpoint">
         <strong>{timeLabel(segment.departure)}</strong>
         <span>{shortAirportLabel(segment.from, airportLabel)}</span>
         <small>{dateLabel(segment.departure)}</small>
        </div>
        <div className="ticket-flight-duration">
         <span>{durationLabel(segment.departure, segment.arrival)}</span>
         <i/>
         <small>{segmentIndex === group.segments.length - 1 ? "Arrival" : "Connection"}</small>
        </div>
        <div className="ticket-flight-endpoint">
         <strong>{timeLabel(segment.arrival)}</strong>
         <span>{shortAirportLabel(segment.to, airportLabel)}</span>
         <small>{dateLabel(segment.arrival)}</small>
        </div>
        <div className="ticket-flight-baggage">{segment.baggageIncluded === null ? "Baggage unconfirmed" : segment.baggageIncluded ? "Baggage included" : "No checked baggage"}</div>
       </div>)}
      </div>
     </article>
     {route.selfTransfer && groupIndex < visibleGroups.length - 1 && (() => {
      const next = visibleGroups[groupIndex + 1];
      const nextFirst = next.segments[0].segment;
      const transferAirport = last.to;
      const changedAirport = transferAirport !== nextFirst.from;
      const gapMinutes = Math.round((Date.parse(nextFirst.departure) - Date.parse(last.arrival)) / 60000);
      return <div className="ticket-transfer">
       <div className="ticket-transfer-icon">↔</div>
       <div><strong>{changedAirport ? "Airport change after Ticket " + (groupIndex + 1) : "Self-transfer at " + shortAirportLabel(transferAirport, airportLabel)}</strong>
        <p>{changedAirport ? "Arrive at " + shortAirportLabel(transferAirport, airportLabel) + " and travel independently to " + shortAirportLabel(nextFirst.from, airportLabel) + " for Ticket " + (groupIndex + 2) + "." : "Collect baggage if required, clear immigration where applicable, and check in again for Ticket " + (groupIndex + 2) + "."}{Number.isFinite(gapMinutes) && gapMinutes >= 0 ? " Scheduled gap: " + Math.floor(gapMinutes / 60) + "h " + (gapMinutes % 60) + "m." : ""}</p>
       </div>
       <span className="ticket-not-protected">Not protected</span>
      </div>;
     })()}
    </div>;
   })}
  </div>
  {route.selfTransfer && <p className="ticket-breakdown-note">Tickets are independent bookings, not one protected connection. A delay or cancellation on Ticket 1 may cause you to miss Ticket 2 without rebooking protection.</p>}
 </section>;
}
