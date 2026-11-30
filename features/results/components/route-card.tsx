"use client";
import { useState } from "react";
import type { RouteOption, BookingLink } from "@/lib/types";
import { formatDuration, formatMoney } from "@/lib/engine/format";
import { freshnessLabel } from "@/lib/engine/freshness";
import { RouteStats } from "@/features/results/components/route-stats";
import { RouteCostBreakdown } from "@/features/results/components/route-cost-breakdown";
import { buildGoogleFlightsUrl } from "@/features/results/lib/google-flights-link";
import { getPricePresentation } from "@/features/results/lib/price-presentation";
import { getOfficialAirlineLinks } from "@/features/results/lib/airline-links";
import { TicketBreakdown } from "@/features/results/components/ticket-breakdown";
import { assessRouteConfidence } from "@/features/results/lib/route-confidence";
export function RouteCard({ route, index, onSave, airportLabel }: { route: RouteOption; index: number; onSave: (route: RouteOption) => void; airportLabel: (code: string) => string }) {
 const [links,setLinks] = useState<BookingLink[]>([]);
 const [busy,setBusy] = useState(false);
 const [detailsOpen,setDetailsOpen] = useState(false);
 const [bookingOpen,setBookingOpen] = useState(false);
 const [airlineSitesOpen,setAirlineSitesOpen] = useState(false);
 const [bookingError,setBookingError] = useState("");
 const freshness = freshnessLabel(route.observedAt);
 const googleFlightsUrl = buildGoogleFlightsUrl(route);
 const pricePresentation = getPricePresentation(route);
 const airlineLinks = getOfficialAirlineLinks(route);
 const bookingIds = route.bookingIds ?? (route.bookingId ? [route.bookingId] : []);
 const ticketCount = route.ticketGroups?.length;
 const confidence = assessRouteConfidence(route);
 const shortAirportLabel = (code: string) => {
  const full = airportLabel(code);
  const city = full.split(" — ")[0];
  return city === full ? code : city + " (" + code + ")";
 };
 async function findBookingOptions() {
  if (!bookingIds.length) return;
  setBusy(true); setBookingError("");
  try {
   const responses = await Promise.all(bookingIds.map(async ignavId => {
    const response = await fetch("/api/booking-links", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ignavId }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "Booking lookup failed.");
    return (data.bookingLinks ?? []) as BookingLink[];
   }));
   setLinks(responses.flat()); setBookingOpen(true);
  } catch (cause) { setBookingError(cause instanceof Error ? cause.message : "Booking lookup failed."); }
  finally { setBusy(false); }
 }
 return <article className="route-card">
  <div className="route-card-top"><div><span className="pill">OPTION {String(index + 1).padStart(2,"0")} · {route.dataQuality}</span> <span className={"pill risk-" + route.risk.toLowerCase()}>{route.risk} RISK</span> {route.selfTransfer && <span className="pill separate-ticket-pill">{ticketCount ? ticketCount + " SEPARATE TICKETS" : "SELF-TRANSFER · TICKET COUNT UNKNOWN"}</span>}<h3>{route.tripType === "round_trip" || route.tripType === "multi_city" ? route.label : route.segments.length ? shortAirportLabel(route.segments[0].from) + " → " + shortAirportLabel(route.segments.at(-1)!.to) : route.label}</h3><div className="muted small route-via">{[...new Set(route.segments.slice(0,-1).map(segment => segment.to))].map(code => shortAirportLabel(code)).join(" · ")}</div><div className="muted small">{route.segments.length} segments · {formatDuration(route.durationMinutes)} flight time{route.totalElapsedMinutes !== undefined ? " · "+formatDuration(route.totalElapsedMinutes)+" total trip span" : ""} · {freshness.label}</div></div><div className={"price-block price-"+pricePresentation.tone}><small className="muted">{pricePresentation.label.toUpperCase()}</small><div className="kpi">{formatMoney(route.totalCost,route.currency)}</div><small className="muted">{pricePresentation.detail}</small></div></div>
  <div className="route-actions"><button className="btn secondary" onClick={() => onSave(route)}>☆ Save journey</button>{googleFlightsUrl && <a className="btn secondary" href={googleFlightsUrl} target="_blank" rel="noopener noreferrer">{route.tripType === "multi_city" ? "Open first leg on Google Flights ↗" : "Compare on Google Flights ↗"}</a>}<button className="btn secondary" aria-expanded={detailsOpen} onClick={() => setDetailsOpen(value => !value)}>{detailsOpen ? "Hide details" : "View details"}</button>{bookingIds.length > 0 && <button className="btn" disabled={busy} onClick={findBookingOptions}>{busy ? "Loading sellers…" : "Find booking options ↗"}</button>}{airlineLinks.length > 0 && <button className="btn secondary" aria-expanded={airlineSitesOpen} onClick={() => setAirlineSitesOpen(value => !value)}>{airlineSitesOpen ? "Hide airline sites" : "Official airline websites"}</button>}</div>
  <TicketBreakdown route={route} airportLabel={airportLabel}/>
  <RouteStats route={route}/>
  <section className="route-confidence" aria-label="Route data and connection confidence">
   <div className="route-confidence-heading"><strong>Journey confidence</strong><span>{confidence.score}/100 · {confidence.label}</span></div>
   <div className="route-confidence-track" role="meter" aria-label="Journey confidence score" aria-valuemin={0} aria-valuemax={100} aria-valuenow={confidence.score}><span style={{ width: confidence.score + "%" }}/></div>
   <p>Heuristic checks of connection continuity, ticket structure, fare data and baggage certainty. This is not a probability or a booking guarantee.</p>
   {confidence.reasons.length > 0 && <ul>{confidence.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>}
  </section>
  {detailsOpen && <div className="route-detail-panel"><RouteCostBreakdown route={route}/>{route.journeyLegs?.length ? <div className="multi-city-breakdown">{route.journeyLegs.map(leg => <section className="multi-city-breakdown-leg" key={leg.legNumber}><header><div><strong>FLIGHT {leg.legNumber}</strong><span>{airportLabel(leg.origin)} → {airportLabel(leg.destination)}</span></div><small>{new Date(leg.departureDate+"T12:00:00").toLocaleDateString(undefined,{dateStyle:"medium"})} · {formatDuration(leg.flightDurationMinutes)}</small></header>{leg.legNumber>1 && <div className="multi-city-gap"><strong>{formatDuration(leg.timeBeforeMinutes)} between flights</strong>{leg.airportChangeBefore ? <span>Airport change required — arrange ground transport</span> : <span>Same-airport interval before next departure</span>}</div>}<div className="timeline">{route.segments.slice(leg.segmentStart,leg.segmentEnd+1).map((segment,segmentIndex) => <div className="timeline-segment" key={leg.segmentStart+segmentIndex}><div className="timeline-dot"/><b>{airportLabel(segment.from)} → {airportLabel(segment.to)}</b><div className="muted small">{segment.carrier} {segment.flightNumber ?? ""}</div><div className="small">{new Date(segment.departure).toLocaleString()} – {new Date(segment.arrival).toLocaleString()}</div>{segment.baggageIncluded === null ? <div className="muted small">Baggage inclusion not confirmed</div> : <div className="muted small">{segment.baggageIncluded ? "Baggage included" : "Baggage not included"}</div>}</div>)}</div></section>)}</div> : <div className="timeline">{route.segments.map((segment,segmentIndex) => <div className="timeline-segment" key={segmentIndex}><div className="timeline-dot"/><b>{airportLabel(segment.from)} → {airportLabel(segment.to)}</b><div className="muted small">{segment.carrier} {segment.flightNumber ?? ""}</div><div className="small">{new Date(segment.departure).toLocaleString()} – {new Date(segment.arrival).toLocaleString()}</div>{segment.baggageIncluded === null ? <div className="muted small">Baggage inclusion not confirmed</div> : <div className="muted small">{segment.baggageIncluded ? "Baggage included" : "Baggage not included"}</div>}</div>)}</div>}{route.warnings.map(warning => <p className="warning-text" key={warning}>ⓘ {warning}</p>)}{route.sources.length > 0 && <p className="muted small">Sources: {route.sources.join(" · ")}</p>}</div>}
  {airlineSitesOpen && <div className="booking-options"><div className="booking-heading"><strong>Official airline websites</strong><button className="text-link" onClick={() => setAirlineSitesOpen(false)}>Close</button></div><p className="muted small">These are official airline homepages, not prefilled booking links. Search the route and dates on the airline website and confirm the exact flight and fare.</p>{airlineLinks.map(airline => <a className="booking-option" key={airline.iata} href={airline.website} target="_blank" rel="noopener noreferrer"><span><b>{airline.name}</b><small>Official airline website · {airline.iata}</small></span><strong>Visit site ↗</strong></a>)}</div>}
  {bookingError && <div className="error-panel" role="alert">{bookingError}</div>}
  {bookingOpen && <div className="booking-options"><div className="booking-heading"><strong>Available seller handoffs</strong><button className="text-link" onClick={() => setBookingOpen(false)}>Close</button></div>{links.length ? links.map((link,linkIndex) => <a className="booking-option" key={linkIndex} href={link.url} target="_blank" rel="noreferrer"><span><b>{link.provider}</b><small>{link.providerType ?? "Seller"}{link.specificity === "exact_flight" ? " · Exact flight" : " · Confirm flight selection"}</small></span><strong>{link.price ? formatMoney(link.price,link.currency || route.currency) : "View offer"} ↗</strong></a>) : <p className="muted small">No usable seller links were returned for this itinerary.</p>}</div>}
 </article>;
}
