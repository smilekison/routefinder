"use client";

import { useEffect, useState } from "react";
import type { FareAlertRule } from "@/features/alerts/types";
import { getAlertRules, saveAlertRule, deleteAlertRule } from "@/features/alerts/lib/alert-rules";
import { evaluateFareAlert } from "@/features/alerts/lib/evaluate-fare-alert";
import { AlertsEmptyState } from "@/features/alerts/components/alerts-empty-state";
import { SectionCard } from "@/features/shared/components/section-card";
import { StatusPill } from "@/features/shared/components/status-pill";
import { isAirportCode } from "@/features/shared/utils/airports";
import { addDays, toLocalDateInput } from "@/features/shared/utils/dates";
import { formatMoney } from "@/features/shared/utils/currency";

export function AlertsWorkspace() {
 const [origin,setOrigin] = useState("KTM"),[destination,setDestination] = useState("PLQ"),[target,setTarget] = useState("400"),[currency,setCurrency] = useState("EUR"),[rules,setRules] = useState<FareAlertRule[]>([]),[error,setError] = useState(""),[checkingId,setCheckingId] = useState<string | null>(null);
 useEffect(() => setRules(getAlertRules()), []);
 function createRule() {
  setError("");
  const price = Number(target);
  if (!isAirportCode(origin) || !isAirportCode(destination) || origin.toUpperCase() === destination.toUpperCase()) { setError("Enter two different, valid three-letter airport codes."); return; }
  if (!Number.isFinite(price) || price <= 0 || price > 1_000_000) { setError("Enter a target price between 0 and 1,000,000."); return; }
  const rule: FareAlertRule = { id: crypto.randomUUID(), origin: origin.toUpperCase(), destination: destination.toUpperCase(), targetPrice: price, currency, createdAt: new Date().toISOString(), enabled: true };
  setRules(saveAlertRule(rule));
 }
 async function checkRule(rule: FareAlertRule) {
  setCheckingId(rule.id); setError("");
  try {
   const start = toLocalDateInput();
   const end = addDays(start, 30);
   const response = await fetch("/api/cheapest-dates", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ origin: rule.origin, destination: rule.destination, start, end, adults: 1, checkedBags: 0 }),
    cache: "no-store"
   });
   const payload = await response.json().catch(() => ({}));
   if (!response.ok) throw new Error(typeof payload.error === "string" ? payload.error : "Unable to check live fares.");
   const check = evaluateFareAlert(Array.isArray(payload.dates) ? payload.dates : [], rule.targetPrice, rule.currency);
   const updated = { ...rule, lastCheck: check };
   setRules(saveAlertRule(updated));
  } catch (cause) {
   setError(cause instanceof Error ? cause.message : "Live fare check failed. Please try again.");
  } finally {
   setCheckingId(null);
  }
 }
 function removeRule(id: string) { setRules(deleteAlertRule(id)); }
 function checkLabel(rule: FareAlertRule) {
  switch (rule.lastCheck?.status) {
   case "TARGET_REACHED": return "Target reached";
   case "ABOVE_TARGET": return "Above target";
   case "CURRENCY_MISMATCH": return "Currency mismatch";
   case "NO_FARES": return "No fares returned";
   default: return "Not checked";
  }
 }
 return <>
  <SectionCard title="Create a fare target" description="Save a price threshold, then check the lowest one-way fares over the next 31 days using your configured live fare provider.">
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
    <strong>{formatMoney(rule.targetPrice,rule.currency)}</strong>
    <StatusPill tone={rule.lastCheck?.status === "TARGET_REACHED" ? "success" : rule.lastCheck?.status === "ABOVE_TARGET" ? "warning" : "neutral"}>{checkLabel(rule)}</StatusPill>
    <div className="alert-check-detail">
     {rule.lastCheck?.lowestPrice !== undefined && rule.lastCheck.lowestCurrency && <p className="muted small">Lowest found: <strong>{formatMoney(rule.lastCheck.lowestPrice,rule.lastCheck.lowestCurrency)}</strong>{rule.lastCheck.departureDate ? " · " + rule.lastCheck.departureDate : ""}</p>}
     {rule.lastCheck && <p className="muted small">Checked {new Date(rule.lastCheck.checkedAt).toLocaleString()} · {rule.lastCheck.faresChecked} fare date(s) returned</p>}
    </div>
    <div className="alert-rule-actions">
     <button className="btn secondary" type="button" onClick={() => void checkRule(rule)} disabled={checkingId !== null}>{checkingId === rule.id ? "Checking fares…" : "Check live fares"}</button>
     <button className="btn secondary" type="button" onClick={() => removeRule(rule.id)}>Delete</button>
    </div>
   </article>) : <AlertsEmptyState/>}
  </SectionCard>
  <p className="muted small">Checks are user-initiated, one-way, one adult, no checked baggage, and cover the next 31 calendar days. They do not run in the background or send notifications. Currency conversion is intentionally not applied.</p>
 </>;
}
