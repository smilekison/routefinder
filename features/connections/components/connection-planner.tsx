"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock3, PlaneTakeoff } from "lucide-react";
import { assessConnection } from "../lib/assess-connection";
import type { ConnectionAssessmentStatus } from "../types";

function toLocalInput(value: Date) {
  const local = new Date(value.getTime() - value.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}
function initialTimes() {
  const arrival = new Date();
  arrival.setDate(arrival.getDate() + 30);
  arrival.setHours(10, 0, 0, 0);
  const departure = new Date(arrival);
  departure.setHours(16, 0, 0, 0);
  return { arrival: toLocalInput(arrival), departure: toLocalInput(departure) };
}
const statusClass: Record<ConnectionAssessmentStatus, string> = {
  invalid: "connection-result-invalid",
  airport_change: "connection-result-warning",
  too_short: "connection-result-danger",
  comfortable: "connection-result-success",
  long_layover: "connection-result-warning"
};

export function ConnectionPlanner() {
  const defaults = useMemo(initialTimes, []);
  const [arrivalAirport, setArrivalAirport] = useState("IST");
  const [departureAirport, setDepartureAirport] = useState("IST");
  const [arrivalTime, setArrivalTime] = useState(defaults.arrival);
  const [departureTime, setDepartureTime] = useState(defaults.departure);
  const [minimumBufferHours, setMinimumBufferHours] = useState(4);
  const result = useMemo(() => assessConnection({ arrivalAirport, departureAirport, arrivalTime, departureTime, minimumBufferHours }), [arrivalAirport, departureAirport, arrivalTime, departureTime, minimumBufferHours]);
  const ResultIcon = result.status === "comfortable" ? CheckCircle2 : result.status === "invalid" ? Clock3 : AlertTriangle;
  return <div className="connection-planner">
    <section className="card connection-form">
      <div className="connection-form-heading"><span className="capability-icon"><PlaneTakeoff size={18}/></span><div><strong>Connection details</strong><p className="muted small">Use the local times shown on your flight itinerary.</p></div></div>
      <div className="form-grid">
        <div className="field"><label htmlFor="connection-arrival-airport">ARRIVAL AIRPORT</label><input id="connection-arrival-airport" maxLength={3} value={arrivalAirport} onChange={event => setArrivalAirport(event.target.value.toUpperCase())}/></div>
        <div className="field"><label htmlFor="connection-departure-airport">ONWARD AIRPORT</label><input id="connection-departure-airport" maxLength={3} value={departureAirport} onChange={event => setDepartureAirport(event.target.value.toUpperCase())}/></div>
        <div className="field"><label htmlFor="connection-arrival-time">INBOUND ARRIVAL</label><input id="connection-arrival-time" type="datetime-local" value={arrivalTime} onChange={event => setArrivalTime(event.target.value)}/></div>
        <div className="field"><label htmlFor="connection-departure-time">ONWARD DEPARTURE</label><input id="connection-departure-time" type="datetime-local" value={departureTime} onChange={event => setDepartureTime(event.target.value)}/></div>
        <div className="field"><label htmlFor="connection-buffer">MINIMUM BUFFER</label><select id="connection-buffer" value={minimumBufferHours} onChange={event => setMinimumBufferHours(Number(event.target.value))}>{[2,3,4,5,6,8,10,12].map(hours => <option value={hours} key={hours}>{hours} hours</option>)}</select></div>
      </div>
    </section>
    <section className={"connection-result card " + statusClass[result.status]} aria-live="polite">
      <div className="connection-result-heading"><ResultIcon size={21}/><div><span className="eyebrow">CONNECTION ASSESSMENT</span><h3>{result.title}</h3></div></div>
      <p>{result.explanation}</p>
      {result.layoverMinutes !== null && <div className="connection-metrics"><div><small>LAYOVER</small><strong>{Math.floor(result.layoverMinutes / 60)}h {result.layoverMinutes % 60}m</strong></div><div><small>MINIMUM BUFFER</small><strong>{minimumBufferHours}h</strong></div></div>}
      {result.warnings.length > 0 && <ul>{result.warnings.map(warning => <li key={warning}>{warning}</li>)}</ul>}
    </section>
    <p className="muted small connection-disclaimer">This planner checks airport codes and elapsed time only. It does not know airline minimum connection times, terminal layouts, immigration eligibility, baggage arrangements, ticket protection or live delay conditions.</p>
  </div>;
}
