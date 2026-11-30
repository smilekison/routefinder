"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Circle, RotateCcw } from "lucide-react";
import { checklistItems, CHECKLIST_STORAGE_KEY, getChecklistProgress, getChecklistSummary } from "../lib/checklist";
import type { ChecklistCategory } from "../types";

const groups: { id: ChecklistCategory; title: string; description: string }[] = [
  { id: "documents", title: "Documents & entry", description: "Prepare travel documents and check official entry guidance." },
  { id: "booking", title: "Bookings & baggage", description: "Make sure the ticket details match the journey you intend to take." },
  { id: "connections", title: "Connections & transfers", description: "Pay special attention to independent tickets and airport changes." },
  { id: "airport", title: "Airport day", description: "Keep the practical details ready for departure." }
];

export function ChecklistWorkspace() {
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { setProgress(getChecklistProgress(window.localStorage.getItem(CHECKLIST_STORAGE_KEY))); }
    catch { setProgress({}); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(progress)); } catch { /* Storage may be unavailable in private browsing. */ }
  }, [progress, ready]);
  const summary = useMemo(() => getChecklistSummary(progress), [progress]);
  function toggle(id: string) { setProgress(current => ({ ...current, [id]: !current[id] })); }
  function reset() { setProgress({}); }
  return <div className="checklist-workspace">
    <section className="checklist-progress card" aria-label="Checklist progress">
      <div className="checklist-progress-copy"><span className="eyebrow">YOUR PREPARATION</span><strong>{summary.completed} of {summary.total} completed</strong><span className="muted small">Saved on this device</span></div>
      <div className="checklist-progress-meter" role="progressbar" aria-valuemin={0} aria-valuemax={summary.total} aria-valuenow={summary.completed} aria-label="Checklist completion"><span style={{ width: summary.percentage + "%" }}/></div>
      <strong className="checklist-percent">{summary.percentage}%</strong>
    </section>
    {groups.map(group => {
      const items = checklistItems.filter(item => item.category === group.id);
      const done = items.filter(item => progress[item.id]).length;
      return <section className="checklist-group card" key={group.id}>
        <div className="checklist-group-heading"><div><span className="eyebrow">{group.title.toUpperCase()}</span><p className="muted small">{group.description}</p></div><span className="checklist-count">{done}/{items.length}</span></div>
        <div className="checklist-items">{items.map(item => <label className={"checklist-item" + (progress[item.id] ? " is-complete" : "")} key={item.id}>
          <input type="checkbox" checked={!!progress[item.id]} onChange={() => toggle(item.id)} />
          <span className="checklist-check" aria-hidden="true">{progress[item.id] ? <CheckCircle2 size={19}/> : <Circle size={19}/>}</span>
          <span className="checklist-item-copy"><strong>{item.title}</strong><small>{item.detail}</small></span>
          {item.required && <span className="checklist-required">IMPORTANT</span>}
        </label>)}</div>
      </section>;
    })}
    <div className="checklist-footer"><p className="muted small">This is a planning aid, not an immigration or airline eligibility decision. Always confirm requirements with official authorities and your carriers.</p><button className="btn secondary" type="button" onClick={reset}><RotateCcw size={15}/> Reset checklist</button></div>
  </div>;
}
