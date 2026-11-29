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
import { useAirportLabels } from "@/features/search/hooks/use-airport-labels";
import { SearchSummary } from "@/features/search/components/search-summary";
import { buildGoogleFlightsSearchUrl } from "@/features/results/lib/google-flights-link";

export function ResultsWorkspace() {
 const [routes,setRoutes] = useState<RouteOption[]>([]);
 const [notice,setNotice] = useState("Preparing your route search…");
 const [provider,setProvider] = useState("");
 const [meta,setMeta] = useState<Record<string, unknown>>({});
 const [searchRequest,setSearchRequest] = useState<SearchRequest | null>(null);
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
   setSearchRequest(request);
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
 const discoveryAirportCodes = Array.isArray(meta.hubDiscovery)
  ? (meta.hubDiscovery as Array<{destination:string;origins?:Array<{origin:string;searched?:string[];connectedHubs?:string[]} >}>).flatMap(group => [group.destination, ...(group.origins ?? []).flatMap(item => [item.origin, ...(item.searched ?? []), ...(item.connectedHubs ?? [])])])
  : [];
 const airportLabel = useAirportLabels([
  ...visible.flatMap(route => route.segments.flatMap(segment => [segment.from, segment.to])),
  ...(Array.isArray(meta.destinationAirports) ? meta.destinationAirports as string[] : []),
  ...discoveryAirportCodes
 ]);
 const googleFlightsSearchUrl = searchRequest ? buildGoogleFlightsSearchUrl(searchRequest) : null;
 function handleSave(route: RouteOption) { saveRoute(route); setSavedMessage(route.label + " saved to your journeys on this device."); }
 return <>
  <div className="results-top-actions"><button className="btn secondary" onClick={() => void load()} disabled={loading}>{loading ? "Searching…" : "↻ Refresh"}</button><ResultsToolbar sort={sort} onSortChange={setSort} count={visible.length} onExport={() => downloadRoutesCsv(visible)} disabled={!visible.length}/></div>
  {searchRequest && <SearchSummary request={searchRequest}/>}
  {googleFlightsSearchUrl && searchRequest && <div className="notice"><strong>Want to compare directly with Google Flights?</strong><div className="small muted">{searchRequest.tripType === "multi_city" ? "Open the first leg in Google Flights, then add the remaining legs there. " : "Open Google Flights with your main route and travel date prefilled. "}Live prices and availability are shown by Google, not fetched into RouteFinder.</div><a className="text-link" href={googleFlightsSearchUrl} target="_blank" rel="noopener noreferrer">{searchRequest.tripType === "multi_city" ? "Open first leg on Google Flights ↗" : "Compare this search on Google Flights ↗"}</a></div>}
  {savedMessage && <InlineAlert tone="success">{savedMessage} <button className="text-link" onClick={() => setSavedMessage("")}>Dismiss</button></InlineAlert>}
  {notice && <div className="notice">{notice}</div>}{error && <div className="error-panel" role="alert">{error}</div>}
  {provider === "ignav" && Array.isArray(meta.hubDiscovery) && (meta.hubDiscovery as unknown[]).length > 0 && <div className="notice"><strong>Global connection discovery</strong><div className="small muted">The planner checks geographically relevant hubs; the primary destination and first departure airport also get bounded two-intermediate-airport route exploration. {(meta.hubDiscovery as Array<{destination:string;strategy?:string;maxHubsPerOrigin?:number;origins?:Array<{origin:string;searched:string[];firstLegMatches:string[];connectedHubs:string[];failedHubs:string[];multiHopCombinations?:number}>}>).map(group => group.origins?.map(item => airportLabel(group.destination) + " · " + airportLabel(item.origin) + ": " + item.searched.length + " hubs checked, " + item.firstLegMatches.length + " first-leg matches, " + item.connectedHubs.length + " one-hub connections, " + (item.multiHopCombinations ?? 0) + " multi-hop options").join(" | ")).filter(Boolean).join(" · ")}</div><details><summary className="text-link">Show searched hub airports</summary><div className="small muted">{(meta.hubDiscovery as Array<{destination:string;origins?:Array<{origin:string;searched:string[];connectedHubs:string[]}>}>).map(group => group.origins?.map(item => airportLabel(item.origin) + " → " + airportLabel(group.destination) + ": " + item.searched.map(airportLabel).join(" · ") + (item.connectedHubs.length ? " · viable one-hub: " + item.connectedHubs.map(airportLabel).join(", ") : "")).join(" | ")).filter(Boolean).join(" | ")}</div></details></div>}
  {typeof meta.multiCityLegCount === "number" && Array.isArray(meta.legResults) && <div className="notice"><strong>Multi-city flight-leg coverage</strong><div className="small muted">{(meta.legResults as Array<{leg:{origin:string;destination:string;departureDate:string};resultCount:number}>).map((item,index) => "Flight " + (index+1) + " · " + airportLabel(item.leg.origin) + " → " + airportLabel(item.leg.destination) + " · " + item.leg.departureDate + " · " + item.resultCount + " fare options").join(" | ")}</div></div>}
  {Array.isArray(meta.destinationAirports) && (meta.destinationAirports as string[]).length > 1 && <div className="notice"><strong>Country-wide destination search</strong><div className="small muted">Checking these destination airports: {(meta.destinationAirports as string[]).map(airportLabel).join(" · ")}</div></div>}
  {typeof meta.multiHopResults === "number" && meta.multiHopResults > 0 && <div className="notice"><strong>Multi-hop routes found</strong><div className="small muted">{meta.multiHopResults} candidate itineraries include up to two intermediate airports. Check each self-transfer and visa requirement carefully.</div></div>}
  {provider === "demo" && <ProviderDisclaimer demo/>}{provider !== "demo" && routes.length > 0 && <ProviderDisclaimer/>}
  <RouteInsightStrip insights={insights}/>
  <section className="filter-panel">
   <div className="field"><label htmlFor="max-price">MAX PRICE</label><input id="max-price" type="number" min="0" value={maxPrice} onChange={event => setMaxPrice(event.target.value)} placeholder="Any"/></div>
   <div className="field"><label htmlFor="max-hours">MAX DURATION · HOURS</label><input id="max-hours" type="number" min="1" value={maxHours} onChange={event => setMaxHours(event.target.value)} placeholder="Any"/></div>
   <div className="field"><label htmlFor="risk-filter">CONNECTION RISK</label><select id="risk-filter" value={risk} onChange={event => setRisk(event.target.value)}><option value="all">All risk levels</option><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option></select></div>
   <div className="field"><label htmlFor="airline-filter">AIRLINE</label><select id="airline-filter" value={carrier} onChange={event => setCarrier(event.target.value)}><option value="all">All airlines</option>{carriers.map(code => <option key={code} value={code}>{code}</option>)}</select></div>
   <label className="check-filter"><input type="checkbox" checked={includeSelf} onChange={event => setIncludeSelf(event.target.checked)}/> Include separate tickets</label>
  </section>
  {loading ? <div className="card">Searching configured providers and route options…</div> : visible.length ? visible.map((route,index) => <RouteCard key={route.id} route={route} index={index} onSave={handleSave} airportLabel={airportLabel}/>) : <ResultsEmptyState filtered={hasSearch && routes.length > 0}/>}
 </>;
}
