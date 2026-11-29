"use client";

import { useEffect, useState } from "react";
import type { FareAlertRule } from "@/features/alerts/types";
import { getAlertRules, saveAlertRule, deleteAlertRule } from "@/features/alerts/lib/alert-rules";
import { AlertsEmptyState } from "@/features/alerts/components/alerts-empty-state";
import { SectionCard } from "@/features/shared/components/section-card";
import { StatusPill } from "@/features/shared/components/status-pill";
import { isAirportCode } from "@/features/shared/utils/airports";

export function AlertsWorkspace() {
 const [origin,setOrigin] = useState("KTM"),[destination,setDestination] = useState("PLQ"),[target,setTarget] = useState("400"),[currency,setCurrency] = useState("EUR"),[rules,setRules] = useState<FareAlertRule[]>([]),[error,setError] = useState("");
 useEffect(() => setRules(getAlertRules()), []);
 function createRule() {
  setError("");
  const price = Number(target);
  if (!isAirportCode(origin) || !isAirportCode(destination) || origin.toUpperCase() === destination.toUpperCase()) { setError("Enter two different, valid three-letter airport codes."); return; }
  if (!Number.isFinite(price) || price <= 0 || price > 1_000_000) { setError("Enter a target price between 0 and 1,000,000."); return; }
  const rule: FareAlertRule = { id: crypto.randomUUID(), origin: origin.toUpperCase(), destination: destination.toUpperCase(), targetPrice: price, currency, createdAt: new Date().toISOString(), enabled: true };
  setRules(saveAlertRule(rule));
 }
 function removeRule(id: string) { setRules(deleteAlertRule(id)); }
 return <>
  <SectionCard title="Create a fare target" description="Set a route and a price threshold to remember.">
   <div className="form-grid">
    <div className="field"><label htmlFor="alert-origin">FROM · IATA</label><input id="alert-origin" maxLength={3} value={origin} onChange={event => setOrigin(event.target.value.toUpperCase())}/></div>
    <div className="field"><label htmlFor="alert-destination">TO · IATA</label><input id="alert-destination" maxLength={3} value={destination} onChange={event => setDestination(event.target.value.toUpperCase())}/></div>
    <div className="field"><label htmlFor="alert-target">TARGET PRICE</label><input id="alert-target" type="number" min="1" max="1000000" step="0.01" value={target} onChange={event => setTarget(event.target.value)}/></div>
    <div className="field"><label htmlFor="alert-currency">CURRENCY</label><select id="alert-currency" value={currency} onChange={event => setCurrency(event.target.value)}><option>EUR</option><option>GBP</option><option>USD</option></select></div>
   </div>
   {error && <p className="error-text" role="alert">{error}</p>}
   <button className="btn" type="button" onClick={createRule}>Save price target</button>
  </SectionCard>
  <SectionCard title="Your saved targets" description={rules.length + " local rules"}>
   {rules.length ? rules.map(rule => <article className="saved-card alert-rule" key={rule.id}>
    <div><b>{rule.origin} <span className="muted">→</span> {rule.destination}</b><p className="muted small">Created {new Date(rule.createdAt).toLocaleDateString()}</p></div>
    <strong>{new Intl.NumberFormat("en-GB",{style:"currency",currency:rule.currency,maximumFractionDigits:0}).format(rule.targetPrice)}</strong>
    <StatusPill tone="warning">Manual target</StatusPill>
    <button className="btn secondary" type="button" onClick={() => removeRule(rule.id)}>Delete</button>
   </article>) : <AlertsEmptyState/>}
  </SectionCard>
 </>;
}
