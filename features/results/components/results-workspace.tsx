"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { RouteCard } from "@/features/results/components/route-card";
import type { RouteOption, SearchRequest } from "@/lib/types";
import { rankRoutes, type SortMode } from "@/lib/engine/optimizer";
import type { TicketTypeFilter } from "@/lib/engine/filters";
import { filterRoutes } from "@/lib/engine/filters";
import { requestFlightSearch } from "@/features/search/lib/search-client";
import { ROUTE_SEARCH_STORAGE_KEY } from "@/features/shared/constants";
import { ResultsEmptyState } from "@/features/results/components/results-empty-state";
import { ProviderDisclaimer } from "@/features/results/components/provider-disclaimer";
import { ResultsToolbar } from "@/features/results/components/results-toolbar";
import { downloadRoutesCsv } from "@/features/results/lib/export-csv";
import { saveRoute } from "@/features/saved/lib/saved-routes";
import { getRouteInsights } from "@/features/results/lib/route-insights";
import { InlineAlert } from "@/features/shared/components/inline-alert";
import { useAirportLabels } from "@/features/search/hooks/use-airport-labels";
import { formatMoney, formatDuration } from "@/lib/engine/format";

export function ResultsWorkspace() {
 const router = useRouter();
 const [routes,setRoutes] = useState<RouteOption[]>([]);
 const [notice,setNotice] = useState("");
 const [provider,setProvider] = useState("");
 const [meta,setMeta] = useState<Record<string, unknown>>({});
 const [searchRequest,setSearchRequest] = useState<SearchRequest | null>(null);
 const [sort,setSort] = useState<SortMode>("CHEAPEST");
 const [loading,setLoading] = useState(true);
 const [error,setError] = useState("");
 const [maxPrice,setMaxPrice] = useState("");
 const [maxHours,setMaxHours] = useState("");
 const [risk,setRisk] = useState("all");
 const [ticketType,setTicketType] = useState<TicketTypeFilter>("all");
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
   // Multi-city journeys default to fastest complete combination; users can
   // still switch to cheapest or balanced in the results toolbar.
   setSort(request.tripType === "multi_city" ? "FASTEST" : "CHEAPEST");
   const response = await requestFlightSearch(request);
   setRoutes(response.routes ?? []);
   setProvider(response.provider ?? "");
   setNotice(response.notice ?? "");
   setMeta(response.meta ?? {});
  } catch (cause) {
   setError(cause instanceof Error ? cause.message : "Search failed. Please try again.");
   setNotice("");
  } finally { setLoading(false); }
 }
 useEffect(() => { void load(); }, []);

 const visible = useMemo(() => rankRoutes(filterRoutes(routes, {
  maxPrice: maxPrice ? Number(maxPrice) : undefined,
  maxDurationHours: maxHours ? Number(maxHours) : undefined,
  risks: risk === "all" ? [] : [risk],
  airlines: carrier === "all" ? [] : [carrier],
  includeSelfTransfers: true,
  ticketType
 }), sort), [routes,sort,maxPrice,maxHours,risk,carrier,ticketType]);
 const carriers = useMemo(() => [...new Set(routes.flatMap(route => route.segments.map(segment => segment.carrier)))].sort(), [routes]);
 const insights = useMemo(() => getRouteInsights(visible),[visible]);
 const filtersActive = Boolean(maxPrice || maxHours || risk !== "all" || carrier !== "all" || ticketType !== "all");
 const discoveryAirportCodes = Array.isArray(meta.hubDiscovery)
  ? (meta.hubDiscovery as Array<{destination:string;origins?:Array<{origin:string;searched?:string[];connectedHubs?:string[]}>}>).flatMap(group => [group.destination,...(group.origins ?? []).flatMap(item => [item.origin,...(item.searched ?? []),...(item.connectedHubs ?? [])])])
  : [];
 const airportLabel = useAirportLabels([
  ...(searchRequest?.origins ?? []),
  ...(searchRequest?.destinationAirports ?? []),
  ...(searchRequest?.destination ? [searchRequest.destination] : []),
  ...visible.flatMap(route => route.segments.flatMap(segment => [segment.from,segment.to])),
  ...discoveryAirportCodes
 ]);
 function handleSave(route: RouteOption) {
  saveRoute(route);
  setSavedMessage(route.label + " saved to your journeys on this device.");
 }
 const shortAirportLabel = (code: string) => {
  const full = airportLabel(code);
  const city = full.split(" — ")[0];
  return city === full ? code : city + " (" + code + ")";
 };
 const journeyTitle = searchRequest
  ? (searchRequest.tripType === "multi_city"
    ? (searchRequest.multiCityLegs ?? []).map(leg => shortAirportLabel(leg.origin) + " → " + shortAirportLabel(leg.destination)).join(" · ")
    : (searchRequest.origins ?? []).map(shortAirportLabel).join(", ") + " → " + shortAirportLabel(searchRequest.destination))
  : "Your flight options";

 return <div className="results-workspace">
  <header className="results-page-header">
   <div className="results-page-heading">
    <span className="eyebrow">ROUTEFINDER · FLIGHT DISCOVERY</span>
    <h1>Search results</h1>
    <p>{journeyTitle}{searchRequest ? " · " + searchRequest.adults + (searchRequest.adults === 1 ? " adult" : " adults") + " · " + searchRequest.departureDate : ""}</p>
   </div>
   <div className="results-page-actions">
    <button className="btn secondary" type="button" onClick={() => router.push("/search?edit=1")}>✎ Edit journey</button>
    <button className="btn secondary" type="button" onClick={() => void load()} disabled={loading}>{loading ? "Searching…" : "↻ Refresh"}</button>
   </div>
  </header>

  {savedMessage && <InlineAlert tone="success">{savedMessage} <button className="text-link" onClick={() => setSavedMessage("")}>Dismiss</button></InlineAlert>}
  {notice && <div className="notice results-notice">{notice}</div>}
  {error && <div className="error-panel" role="alert">{error}</div>}
  {searchRequest?.allowSelfTransfer && provider === "ignav" && Number(meta.maxHubs ?? 0) === 0 && <InlineAlert tone="warning">Separate-ticket discovery is switched off on the server. Set ROUTEFINDER_SEARCH_PROFILE=balanced and ROUTEFINDER_MAX_HUBS=3 in your deployment environment, then redeploy and run the search again. The browser setting alone cannot enable provider searches.</InlineAlert>}
  {searchRequest?.allowSelfTransfer && provider === "amadeus" && <InlineAlert tone="warning">The configured Amadeus search currently returns provider itineraries only; RouteFinder's separate-ticket combination builder requires the Ignav live-fare provider.</InlineAlert>}
  {searchRequest?.allowSelfTransfer && provider === "demo" && <InlineAlert tone="info">Demo mode does not generate live separate-ticket combinations. Configure the Ignav live-fare provider and enable Balanced search to discover real multi-ticket routes.</InlineAlert>}
  {meta.requestBudgetReached === true && <InlineAlert tone="warning">The configured provider request budget was reached. Some alternative routes may not have been checked. You can adjust ROUTEFINDER_MAX_PROVIDER_CALLS on the server if broader discovery is worth the additional provider usage.</InlineAlert>}
  {provider === "demo" && <ProviderDisclaimer demo/>}
  {provider !== "demo" && routes.length > 0 && <ProviderDisclaimer/>}

  {insights.length > 0 && <section className="results-highlights" aria-label="Route highlights">
   {insights.map(insight => <article className={"results-highlight highlight-" + insight.kind} key={insight.kind}>
    <span>{insight.label}</span>
    <strong>{formatMoney(insight.route.totalCost,insight.route.currency)}</strong>
    <small>{insight.route.tripType === "round_trip" ? insight.route.label : insight.route.segments.length ? insight.route.segments[0].from + " → " + insight.route.segments.at(-1)!.to : insight.route.label}</small>
    <small>{formatDuration(insight.route.durationMinutes)} · {insight.route.selfTransfer ? (insight.route.ticketGroups?.length ? insight.route.ticketGroups.length + " separate tickets" : "Ticket count unavailable") : "1 ticket"}</small>
   </article>)}
  </section>}

  <section className="results-route-summary" aria-label="Route result summary"><strong>{visible.length} routes</strong><span>{visible.filter(route => !route.selfTransfer).length} single booking</span><span>{visible.filter(route => route.selfTransfer).length} separate-ticket journeys</span>{typeof meta.providerRequestsUsed === "number" && typeof meta.providerRequestLimit === "number" && <span>Provider requests {meta.providerRequestsUsed}/{meta.providerRequestLimit}</span>}</section>

  <section className="filter-panel results-filter-panel" aria-label="Filter flight results">
   <div className="field"><label htmlFor="max-price">MAX PRICE</label><input id="max-price" type="number" min="0" value={maxPrice} onChange={event => setMaxPrice(event.target.value)} placeholder="Any"/></div>
   <div className="field"><label htmlFor="max-hours">MAX DURATION · HOURS</label><input id="max-hours" type="number" min="1" value={maxHours} onChange={event => setMaxHours(event.target.value)} placeholder="Any"/></div>
   <div className="field"><label htmlFor="risk-filter">CONNECTION RISK</label><select id="risk-filter" value={risk} onChange={event => setRisk(event.target.value)}><option value="all">All risk levels</option><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option></select></div>
   <div className="field"><label htmlFor="airline-filter">AIRLINE</label><select id="airline-filter" value={carrier} onChange={event => setCarrier(event.target.value)}><option value="all">All airlines</option>{carriers.map(code => <option key={code} value={code}>{code}</option>)}</select></div>
   <div className="field"><label htmlFor="ticket-type-filter">TICKET TYPE</label><select id="ticket-type-filter" value={ticketType} onChange={event => setTicketType(event.target.value as TicketTypeFilter)}><option value="all">All ticket types</option><option value="single">One booking</option><option value="separate">Separate bookings</option><option value="two">Exactly 2 tickets</option><option value="three_plus">3 or more tickets</option></select></div>
  </section>

  {filtersActive && <div className="results-filter-footer"><span>Filters are narrowing your results.</span><button type="button" className="text-link" onClick={() => { setMaxPrice(""); setMaxHours(""); setRisk("all"); setCarrier("all"); setTicketType("all"); }}>Clear all filters</button></div>}
  <ResultsToolbar sort={sort} onSortChange={setSort} count={visible.length} onExport={() => downloadRoutesCsv(visible)} disabled={!visible.length}/>
  {loading ? <div className="card results-loading">Searching configured providers and building your routes…</div>
   : visible.length ? visible.map((route,index) => <RouteCard key={route.id} route={route} index={index} onSave={handleSave} airportLabel={airportLabel}/>)
   : <ResultsEmptyState filtered={hasSearch && routes.length > 0}/>}
 </div>;
}
