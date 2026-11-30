"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Plus, Trash2, Wallet } from "lucide-react";
import type { BudgetCategory, BudgetLine } from "../types";
import { BUDGET_STORAGE_KEY, normaliseBudgetLines, summariseBudget } from "../lib/budget";
import { budgetToCsv } from "../lib/export-budget";

const categories: { value: BudgetCategory; label: string }[] = [
  { value: "accommodation", label: "Accommodation" }, { value: "food", label: "Food & drinks" },
  { value: "local_transport", label: "Local transport" }, { value: "activities", label: "Activities" },
  { value: "visa", label: "Visa & entry" }, { value: "insurance", label: "Insurance" }, { value: "other", label: "Other" }
];
function money(value: number, currency: string) {
  try { return new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: 0 }).format(value); }
  catch { return value.toFixed(0) + " " + currency; }
}

export function BudgetPlanner() {
  const [lines, setLines] = useState<BudgetLine[]>([]);
  const [ready, setReady] = useState(false);
  const [currency, setCurrency] = useState("EUR");
  const [travellers, setTravellers] = useState(1);
  const [flightCost, setFlightCost] = useState("250");
  const [limit, setLimit] = useState("1000");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<BudgetCategory>("accommodation");
  const [perPerson, setPerPerson] = useState(false);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BUDGET_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          const data = parsed as Record<string, unknown>;
          const storedCurrency = typeof data.currency === "string" && ["EUR","GBP","USD"].includes(data.currency) ? data.currency : "EUR";
          setCurrency(storedCurrency);
          setLines(normaliseBudgetLines(data.lines).filter(line => line.currency === storedCurrency));
          if (typeof data.travellers === "number" && Number.isInteger(data.travellers)) setTravellers(Math.max(1, Math.min(9, data.travellers)));
          if (typeof data.flightCost === "string" && /^\d+(\.\d{1,2})?$/.test(data.flightCost)) setFlightCost(data.flightCost);
          if (typeof data.limit === "string" && /^\d+(\.\d{1,2})?$/.test(data.limit)) setLimit(data.limit);
        }
      }
    } catch { /* Invalid local data is ignored. */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify({ lines, currency, travellers, flightCost, limit })); } catch { /* Storage may be unavailable. */ }
  }, [lines, currency, travellers, flightCost, limit, ready]);
  const summary = useMemo(() => summariseBudget(lines, travellers, Number(flightCost) || 0, Number(limit) || 0), [lines, travellers, flightCost, limit]);
  function exportBudget() {
    const csv = budgetToCsv(lines, travellers, Number(flightCost) || 0, currency);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "routefinder-trip-budget-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function addLine() {
    const value = Number(amount);
    if (!label.trim() || !Number.isFinite(value) || value <= 0 || value > 1_000_000) return;
    setLines(current => [...current, { id: crypto.randomUUID(), label: label.trim().slice(0, 80), amount: value, currency, category, perPerson }]);
    setLabel(""); setAmount("");
  }
  return <div className="budget-planner">
    <section className="budget-controls card">
      <div className="budget-control-heading"><span className="capability-icon"><Wallet size={18}/></span><div><strong>Trip assumptions</strong><p className="muted small">All amounts use one currency. No automatic exchange-rate conversion is applied.</p></div></div>
      <div className="form-grid">
        <div className="field"><label htmlFor="budget-currency">CURRENCY</label><select id="budget-currency" value={currency} disabled={lines.length > 0} onChange={event => setCurrency(event.target.value)}><option>EUR</option><option>GBP</option><option>USD</option></select>{lines.length > 0 && <small className="muted">Remove expense items before changing currency.</small>}</div>
        <div className="field"><label htmlFor="budget-travellers">TRAVELLERS</label><select id="budget-travellers" value={travellers} onChange={event => setTravellers(Number(event.target.value))}>{Array.from({length:9},(_,i)=>i+1).map(n=><option key={n} value={n}>{n}</option>)}</select></div>
        <div className="field"><label htmlFor="budget-flights">FLIGHT COST · TOTAL</label><input id="budget-flights" type="number" min="0" step="0.01" value={flightCost} onChange={event => setFlightCost(event.target.value)}/></div>
        <div className="field"><label htmlFor="budget-limit">TOTAL BUDGET LIMIT</label><input id="budget-limit" type="number" min="0" step="0.01" value={limit} onChange={event => setLimit(event.target.value)} placeholder="0 = no limit"/></div>
      </div>
    </section>
    <section className="budget-summary-grid">
      <article className="budget-summary-card"><small>ESTIMATED TOTAL</small><strong>{money(summary.total,currency)}</strong><span>{travellers} traveller{travellers===1?"":"s"}</span></article>
      <article className="budget-summary-card"><small>PER PERSON</small><strong>{money(summary.perPerson,currency)}</strong><span>Including shared expenses</span></article>
      <article className={"budget-summary-card "+(summary.overBudget?"is-over-budget":"")}><small>{summary.overBudget?"OVER BUDGET":"BUDGET REMAINING"}</small><strong>{money(Math.abs(summary.remaining),currency)}</strong><span>{Number(limit)>0?"Against your planned limit":"Set a limit to track remaining budget"}</span></article>
    </section>
    <section className="card budget-expenses">
      <div className="budget-section-heading"><div><strong>Additional trip expenses</strong><p className="muted small">Add costs per person or once for the whole group.</p></div><div className="budget-heading-actions"><span className="checklist-count">{lines.length} items</span><button className="btn secondary" type="button" onClick={exportBudget}><Download size={15}/> Export CSV</button></div></div>
      <div className="budget-add-row">
        <div className="field"><label htmlFor="budget-item-name">EXPENSE</label><input id="budget-item-name" value={label} maxLength={80} onChange={event=>setLabel(event.target.value)} placeholder="e.g. Hotel for 4 nights"/></div>
        <div className="field"><label htmlFor="budget-item-category">CATEGORY</label><select id="budget-item-category" value={category} onChange={event=>setCategory(event.target.value as BudgetCategory)}>{categories.map(item=><option value={item.value} key={item.value}>{item.label}</option>)}</select></div>
        <div className="field"><label htmlFor="budget-item-amount">AMOUNT · {currency}</label><input id="budget-item-amount" type="number" min="0.01" max="1000000" step="0.01" value={amount} onChange={event=>setAmount(event.target.value)} placeholder="0.00"/></div>
        <label className="budget-per-person"><input type="checkbox" checked={perPerson} onChange={event=>setPerPerson(event.target.checked)}/> Per person</label>
        <button className="btn" type="button" onClick={addLine} disabled={!label.trim() || !(Number(amount)>0)}><Plus size={16}/> Add expense</button>
      </div>
      {lines.length ? <div className="budget-line-list">{lines.map(line=><div className="budget-line" key={line.id}><div><strong>{line.label}</strong><small>{categories.find(item=>item.value===line.category)?.label} · {line.perPerson?"Per person":"Group total"}</small></div><strong>{money(line.amount*(line.perPerson?travellers:1),currency)}</strong><button className="icon-button" type="button" aria-label={"Remove "+line.label} onClick={()=>setLines(current=>current.filter(item=>item.id!==line.id))}><Trash2 size={16}/></button></div>)}</div> : <p className="muted small budget-empty">No additional expenses yet. Add accommodation, food, transfers or other costs above.</p>}
    </section>
    <p className="muted small">Budget estimates are user-entered planning figures, not supplier quotes. Check what your flight fare includes before adding baggage or transfer costs to avoid double-counting.</p>
  </div>;
}
