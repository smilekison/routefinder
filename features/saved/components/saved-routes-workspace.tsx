"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, BookmarkX, Search, Trash2 } from "lucide-react";
import type { RouteOption } from "@/lib/types";
import { formatMoney, formatDuration } from "@/lib/engine/format";
import { getSavedRoutes, removeSavedRoute } from "../lib/saved-routes";
import { SavedEmptyState } from "./saved-empty-state";
import { StatusPill } from "@/features/shared/components/status-pill";
import { useAirportLabels } from "@/features/search/hooks/use-airport-labels";

type SortMode = "recent" | "cheapest" | "fastest" | "safest";
type RouteFilter = "all" | "single" | "separate";

export function SavedRoutesWorkspace() {
  const [items, setItems] = useState<RouteOption[]>([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("recent");
  const [filter, setFilter] = useState<RouteFilter>("all");
  const [ready, setReady] = useState(false);
  useEffect(() => { setItems(getSavedRoutes()); setReady(true); }, []);
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = items.filter(route => {
      const matchesText = !term || route.label.toLowerCase().includes(term) || route.segments.some(segment => segment.carrier.toLowerCase().includes(term) || segment.from.toLowerCase().includes(term) || segment.to.toLowerCase().includes(term) || airportLabel(segment.from).toLowerCase().includes(term) || airportLabel(segment.to).toLowerCase().includes(term));
      const matchesFilter = filter === "all" || (filter === "separate" ? route.selfTransfer : !route.selfTransfer);
      return matchesText && matchesFilter;
    });
    return filtered.sort((a,b) => {
      if (sort === "cheapest") return a.totalCost - b.totalCost;
      if (sort === "fastest") return a.durationMinutes - b.durationMinutes;
      if (sort === "safest") return ({LOW:0,MEDIUM:1,HIGH:2}[a.risk] - {LOW:0,MEDIUM:1,HIGH:2}[b.risk]) || a.totalCost - b.totalCost;
      return 0;
    });
  }, [items, query, sort, filter]);
  const airportLabel = useAirportLabels(visible.flatMap(route => route.segments.flatMap(segment => [segment.from, segment.to])));
  function remove(id: string) { setItems(removeSavedRoute(id)); }
  if (ready && items.length === 0) return <SavedEmptyState/>;
  return <div className="saved-workspace">
    <div className="saved-workspace-toolbar">
      <div className="saved-count"><strong>{items.length}</strong><span>saved {items.length === 1 ? "journey" : "journeys"}</span><StatusPill>Stored on this device</StatusPill></div>
      <div className="saved-controls">
        <label className="saved-search"><Search size={15}/><input aria-label="Search saved journeys" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search route or airline"/></label>
        <select aria-label="Filter saved journeys" value={filter} onChange={event=>setFilter(event.target.value as RouteFilter)}><option value="all">All journeys</option><option value="single">Single itinerary</option><option value="separate">Separate tickets</option></select>
        <select aria-label="Sort saved journeys" value={sort} onChange={event=>setSort(event.target.value as SortMode)}><option value="recent">Recently saved</option><option value="cheapest">Lowest cost</option><option value="fastest">Shortest duration</option><option value="safest">Lowest connection risk</option></select>
      </div>
    </div>
    {visible.length ? <div className="saved-route-grid">{visible.map(route=><article className="card saved-route-card" key={route.id}>
      <div className="saved-route-card-top"><StatusPill tone={route.selfTransfer?"warning":"success"}>{route.selfTransfer?"Separate tickets":"Single itinerary"}</StatusPill><span className="muted small">{route.risk.toLowerCase()} risk</span></div>
      <h3>{route.segments.length ? airportLabel(route.segments[0].from) + " → " + airportLabel(route.segments.at(-1)!.to) : route.label}</h3><p className="muted small">{route.segments.length} flight segments · {formatDuration(route.durationMinutes)} · {route.dataQuality.toLowerCase()} data</p><p className="muted small">{[...new Set(route.segments.slice(0,-1).map(segment=>segment.to))].map(formatAirportLabel).join(" · ")}</p>
      <div className="saved-route-price"><strong>{formatMoney(route.totalCost,route.currency)}</strong><span>estimated journey total</span></div>
      <div className="saved-route-card-actions"><Link className="btn secondary" href="/compare"><ArrowLeftRight size={15}/> Compare</Link><button className="btn secondary" type="button" onClick={()=>remove(route.id)}><Trash2 size={15}/> Remove</button></div>
    </article>)}</div> : <div className="card saved-filter-empty"><BookmarkX size={22}/><strong>No matching saved journeys</strong><p className="muted small">Try a different search term or filter.</p><button className="btn secondary" onClick={()=>{setQuery("");setFilter("all");}}>Clear filters</button></div>}
    <p className="muted small">Saved journeys are stored in this browser only. They are not synced across devices or refreshed for current availability.</p>
  </div>;
}
