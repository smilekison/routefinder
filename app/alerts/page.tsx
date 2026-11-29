"use client";
import { useEffect, useState } from "react";
import { Shell } from "@/features/shared/components/app-shell";
import type { FareAlertRule } from "@/features/alerts/types";
import { getAlertRules, saveAlertRule, deleteAlertRule } from "@/features/alerts/lib/alert-rules";
import { AlertsEmptyState } from "@/features/alerts/components/alerts-empty-state";
import { PageHeading } from "@/features/shared/components/page-heading";
import { SectionCard } from "@/features/shared/components/section-card";
import { InlineAlert } from "@/features/shared/components/inline-alert";
import { StatusPill } from "@/features/shared/components/status-pill";
import { isAirportCode } from "@/features/shared/utils/airports";
export default function AlertsPage() {
 const [origin,setOrigin] = useState("KTM"),[destination,setDestination] = useState("PLQ"),[target,setTarget] = useState("400"),[currency,setCurrency] = useState("EUR"),[rules,setRules] = useState<FareAlertRule[]>([]),[error,setError] = useState("");
 useEffect(() => setRules(getAlertRules()), []);
 function createRule() {
  setError("");
  if (!isAirportCode(origin) || !isAirportCode(destination) || origin.toUpperCase() === destination.toUpperCase()) { setError("Enter two different, valid three-letter airport codes."); return; }
  if (!Number.isFinite(Number(target)) || Number(target) <= 0) { setError("Enter a target price greater than zero."); return; }
  const rule: FareAlertRule = { id: crypto.randomUUID(), origin: origin.toUpperCase(), destination: destination.toUpperCase(), targetPrice: Number(target), currency, createdAt: new Date().toISOString(), enabled: true };
  setRules(saveAlertRule(rule));
 }
 function removeRule(id: string) { setRules(deleteAlertRule(id)); }
 return <Shell><PageHeading eyebrow="PRICE TARGETS" title="Fare alerts" description="Save the prices you would like to pay. Your rules are organised here for reference."/><InlineAlert tone="warning">These are local target-price rules only. Background fare monitoring, push notifications and email delivery are not enabled.</InlineAlert><SectionCard title="Create a fare target" description="Set a route and a price threshold to remember."><div className="form-grid"><div className="field"><label htmlFor="alert-origin">FROM · IATA</label><input id="alert-origin" maxLength={3} value={origin} onChange={event => setOrigin(event.target.value.toUpperCase())}/></div><div className="field"><label htmlFor="alert-destination">TO · IATA</label><input id="alert-destination" maxLength={3} value={destination} onChange={event => setDestination(event.target.value.toUpperCase())}/></div><div className="field"><label htmlFor="alert-target">TARGET PRICE</label><input id="alert-target" type="number" min="1" value={target} onChange={event => setTarget(event.target.value)}/></div><div className="field"><label htmlFor="alert-currency">CURRENCY</label><select id="alert-currency" value={currency} onChange={event => setCurrency(event.target.value)}><option>EUR</option><option>GBP</option><option>USD</option></select></div></div>{error && <p className="error-text" role="alert">{error}</p>}<button className="btn" onClick={createRule}>Save price target</button></SectionCard><SectionCard title="Your saved targets" description={rules.length + " local rules"}>{rules.length ? rules.map(rule => <article className="saved-card alert-rule" key={rule.id}><div><b>{rule.origin} <span className="muted">→</span> {rule.destination}</b><p className="muted small">Created {new Date(rule.createdAt).toLocaleDateString()}</p></div><strong>{new Intl.NumberFormat("en-GB",{style:"currency",currency:rule.currency,maximumFractionDigits:0}).format(rule.targetPrice)}</strong><StatusPill tone="warning">Manual target</StatusPill><button className="btn secondary" onClick={() => removeRule(rule.id)}>Delete</button></article>) : <AlertsEmptyState/>}</SectionCard></Shell>;
}
