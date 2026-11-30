"use client";
import type { ResultsSort } from "../types";
export function ResultsToolbar({ sort, onSortChange, count, onExport, disabled }: { sort: ResultsSort; onSortChange: (sort: ResultsSort) => void; count: number; onExport: () => void; disabled?: boolean }) {
 return <div className="results-toolbar"><div><strong>{count}</strong><span> journeys match your filters</span></div><div className="results-toolbar-actions"><label className="sr-only" htmlFor="results-sort">Sort routes</label><select id="results-sort" value={sort} onChange={event => onSortChange(event.target.value as ResultsSort)}><option value="CHEAPEST">Lowest price</option><option value="FASTEST">Shortest journey</option><option value="BALANCED">Best balance</option></select><button type="button" className="btn secondary" onClick={onExport} disabled={disabled}>Export CSV</button></div></div>;
}
