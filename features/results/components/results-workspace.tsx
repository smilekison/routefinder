"use client";

import { useEffect, useMemo, useState } from "react";
import { RouteCard } from "@/features/results/components/route-card";
import type { RouteOption, SearchRequest } from "@/lib/types";
import { rankRoutes, type SortMode } from "@/lib/engine/optimizer";
import { filterRoutes } from "@/lib/engine/filters";
import { requestFlightSearch } from "@/features/search/lib/search-client";
import { ROUTE_SEARCH_STORAGE_KEY } from "@/features/shared/constants";
import { ResultsEmptyState } from "@/features/results/components/results-empty-state";
import { ProviderDisclaimer } from "@/features/results/components/provider-disclaimer";
import { ResultsToolbar } from "@/features/results/components/results-toolbar";
import { downloadRoutesCsv } from "@/features/results/lib/export-csv";
import { saveRoute } from "@/features/saved/lib/saved-routes";
import { getRouteInsights } from "@/features/results/lib/route-insights";
import { RouteInsightStrip } from "@/features/results/components/route-insight-strip";
import { InlineAlert } from "@/features/shared/components/inline-alert";

export function ResultsWorkspace() {
 const [routes,setRoutes] = useState<RouteOption[]>([]);
 const [notice,setNotice] = useState("Preparing your route search…");
 const [provider,setProvider] = useState("");
 const [meta,setMeta] = useState<Record<string, unknown>>({});
 const [sort,setSort] = useState<SortMode>("CHEAPEST");
 const [loading,setLoading] = useState(true);
 const [error,setError] = useState("");
 const [maxPrice,setMaxPrice] = useState("");
 const [maxHours,setMaxHours] = useState("");
 const [risk,setRisk] = useState("all");
 const [includeSelf,setIncludeSelf] = useState(true);
 const [carrier,setCarrier] = useState("all");
 const [hasSearch,setHasSearch] = useState(false);
 const [savedMessage,setSavedMessage] = useState("");
 async function load() {
  setLoading(true); setError("");
  try {
   const raw = window.sessionStorage.getItem(ROUTE_SEARCH_STORAGE_KEY);
   if (!raw) { setRoutes([]); setHasSearch(false); setNotice("No saved search was found. Start by creating a new search."); return; }
   setHasSearch(true);
   const request = JSON.parse(raw) as SearchRequest;
   const response = await requestFlightSearch(request);
   setRoutes(response.routes ?? []); setProvider(response.provider ?? ""); setNotice(response.notice ?? "Search complete."); setMeta(response.meta ?? {});
  } catch (cause) {
   setError(cause instanceof Error ? cause.message : "Search failed. Please try again.");
   setNotice("");
  } finally { setLoading(false); }
 }
 useEffect(() => { void load(); }, []);
 const visible = useMemo(() => rankRoutes(filterRoutes(routes, { maxPrice: maxPrice ? Number(maxPrice) : undefined, maxDurationHours: maxHours ? Number(maxHours) : undefined, risks: risk === "all" ? [] : [risk], airlines: carrier === "all" ? [] : [carrier], includeSelfTransfers: includeSelf }), sort), [routes,sort,maxPrice,maxHours,risk,carrier,includeSelf]);
 const carriers = useMemo(() => [...new Set(routes.flatMap(route => route.segments.map(segment => segment.carrier)))].sort(), [routes]);
 const insights = useMemo(() => getRouteInsights(visible),[visible]);
 function handleSave(route: RouteOption) { saveRoute(route); setSavedMessage(route.label + " saved to your journeys on this device."); }
 return <>
  <div className="results-top-actions"><button className="btn secondary" onClick={() => void load()} disabled={loading}>{loading ? "Searching…" : "↻ Refresh"}</button><ResultsToolbar sort={sort} onSortChange={setSort} count={visible.length} onExport={() => downloadRoutesCsv(visible)} disabled={!visible.length}/></div>
  {savedMessage && <InlineAlert tone="success">{savedMessage} <button className="text-link" onClick={() => setSavedMessage("")}>Dismiss</button></InlineAlert>}
  {notice && <div className="notice">{notice}</div>}{error && <div className="error-panel" role="alert">{error}</div>}
  {provider === "ignav" && Boolean(meta.hubDiscovery) && <div className="notice"><strong>Automatic hub discovery</strong><div className="small muted">Geographic search across {(meta.hubDiscovery as { maxHubsPerOrigin: number }).maxHubsPerOrigin} candidate hubs per departure airport. {(meta.hubDiscovery as { origins: Array<{ origin: string; searched: string[]; firstLegMatches: string[]; connectedHubs: string[]; failedHubs: string[] }> }).origins.map(item => item.origin + ": searched " + item.searched.length + ", flight matches " + item.firstLegMatches.length + ", viable hubs " + item.connectedHubs.length + (item.failedHubs.length ? ", provider errors " + item.failedHubs.length : "")).join(" · ")}</div><details><summary className="text-link">Show searched hub airports</summary><div className="small muted">{(meta.hubDiscovery as { origins: Array<{ origin: string; searched: string[]; connectedHubs: string[] }> }).origins.map(item => item.origin + ": " + item.searched.join(", ") + (item.connectedHubs.length ? " · viable: " + item.connectedHubs.join(", ") : "")).join(" | ")}</div></details></div>}
  {provider === "demo" && <ProviderDisclaimer demo/>}{provider !== "demo" && routes.length > 0 && <ProviderDisclaimer/>}
  <RouteInsightStrip insights={insights}/>
  <section className="filter-panel">
   <div className="field"><label htmlFor="max-price">MAX PRICE</label><input id="max-price" type="number" min="0" value={maxPrice} onChange={event => setMaxPrice(event.target.value)} placeholder="Any"/></div>
   <div className="field"><label htmlFor="max-hours">MAX DURATION · HOURS</label><input id="max-hours" type="number" min="1" value={maxHours} onChange={event => setMaxHours(event.target.value)} placeholder="Any"/></div>
   <div className="field"><label htmlFor="risk-filter">CONNECTION RISK</label><select id="risk-filter" value={risk} onChange={event => setRisk(event.target.value)}><option value="all">All risk levels</option><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option></select></div>
   <div className="field"><label htmlFor="airline-filter">AIRLINE</label><select id="airline-filter" value={carrier} onChange={event => setCarrier(event.target.value)}><option value="all">All airlines</option>{carriers.map(code => <option key={code} value={code}>{code}</option>)}</select></div>
   <label className="check-filter"><input type="checkbox" checked={includeSelf} onChange={event => setIncludeSelf(event.target.checked)}/> Include separate tickets</label>
  </section>
  {loading ? <div className="card">Searching configured providers and route options…</div> : visible.length ? visible.map((route,index) => <RouteCard key={route.id} route={route} index={index} onSave={handleSave}/>) : <ResultsEmptyState filtered={hasSearch && routes.length > 0}/>}
 </>;
}
