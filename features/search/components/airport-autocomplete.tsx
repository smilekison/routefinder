"use client";
import { useEffect, useId, useMemo, useState } from "react";
import { useDebouncedValue } from "@/features/shared/hooks/use-debounced-value";
import { findCommonAirports } from "@/features/search/lib/common-airports";
import { formatAirportLabel } from "@/features/search/lib/airport-seed";
import type { Airport } from "@/lib/types";
export function AirportAutocomplete({label,value,onChange}:{label:string;value:string;onChange:(v:string)=>void}) {
 const listId = useId();
 const [query,setQuery] = useState(value);
 const [remoteItems,setRemoteItems] = useState<Airport[]>([]);
 const [open,setOpen] = useState(false);
 const [loading,setLoading] = useState(false);
 const [activeIndex,setActiveIndex] = useState(-1);
 const [nearbyItems,setNearbyItems] = useState<Array<Airport & {distanceKm:number}>>([]);
 const [nearbyOpen,setNearbyOpen] = useState(false);
 const [nearbyLoading,setNearbyLoading] = useState(false);
 const debouncedQuery = useDebouncedValue(query,250);
 useEffect(() => { setQuery(value); },[value]);
 useEffect(() => { setActiveIndex(-1); },[query]);
 const localItems = useMemo(() => findCommonAirports(query),[query]);
 useEffect(() => {
  const term = debouncedQuery.trim();
  setRemoteItems([]);
  if (term.length < 2 || process.env.NEXT_PUBLIC_LIVE_AIRPORT_AUTOCOMPLETE !== "true") { setLoading(false); return; }
  const controller = new AbortController();
  let active = true;
  setLoading(true);
  fetch("/api/airports?q="+encodeURIComponent(term)+"&limit=8",{signal:controller.signal})
   .then(async response => { if (!response.ok) throw new Error("Airport provider unavailable"); return response.json(); })
   .then(data => { if(active) setRemoteItems(Array.isArray(data.airports) ? data.airports : []); })
   .catch(() => { if(active) setRemoteItems([]); })
   .finally(() => { if(active) setLoading(false); });
  return () => { active = false; controller.abort(); };
 },[debouncedQuery]);
 const items = useMemo(() => {
  const merged = new Map<string,Airport>();
  [...remoteItems,...localItems].forEach(airport => merged.set(airport.code,airport));
  return [...merged.values()].slice(0,8);
 },[remoteItems,localItems]);
 const selectedAirport = items.find(airport => airport.code === value.trim().toUpperCase());
 const selectedAirportLabel = selectedAirport ? selectedAirport.city + " — " + selectedAirport.name + ", " + selectedAirport.country + " (" + selectedAirport.code + ")" : formatAirportLabel(value);
 function selectAirport(airport: Airport) { setQuery(airport.code); onChange(airport.code); setOpen(false); setNearbyOpen(false); }
 async function loadNearbyAirports() {
  if (!/^[A-Z]{3}$/.test(value.trim().toUpperCase())) return;
  setNearbyLoading(true); setNearbyOpen(true);
  try {
   const response = await fetch("/api/airports?"+new URLSearchParams({mode:"nearby",code:value.trim().toUpperCase(),radiusKm:"250",limit:"6"}).toString());
   const data = await response.json();
   if (!response.ok) throw new Error(data.error ?? "Nearby airport search is unavailable.");
   setNearbyItems(Array.isArray(data.airports) ? data.airports : []);
  } catch { setNearbyItems([]); }
  finally { setNearbyLoading(false); }
 }
 function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
  if (event.key === "ArrowDown" && items.length) { event.preventDefault(); setOpen(true); setActiveIndex(index => Math.min(index+1,items.length-1)); }
  else if (event.key === "ArrowUp" && items.length) { event.preventDefault(); setOpen(true); setActiveIndex(index => Math.max(index-1,0)); }
  else if (event.key === "Enter" && open && items[activeIndex]) { event.preventDefault(); selectAirport(items[activeIndex]); }
  else if (event.key === "Escape") setOpen(false);
 }
 return <div className="field airport-picker">
  <label>{label}</label>
  <input role="combobox" aria-autocomplete="list" aria-expanded={open && items.length>0} aria-controls={listId} aria-activedescendant={open && items[activeIndex] ? listId+"-"+items[activeIndex].code : undefined} value={query} onChange={event => { const next = event.target.value.toUpperCase(); setQuery(next); onChange(next); setOpen(true); }} onKeyDown={handleKeyDown} onFocus={() => setOpen(true)} onBlur={() => window.setTimeout(() => setOpen(false),120)} placeholder="Search airport, city or country" autoComplete="off"/>
  {open && (items.length>0 || loading) && <div className="airport-options" id={listId} role="listbox">{loading && <div className="airport-option muted">Checking live airport data…</div>}{items.map((airport,index) => <button type="button" role="option" id={listId+"-"+airport.code} aria-selected={index===activeIndex} className={"airport-option"+(index===activeIndex?" active":"")} key={airport.code} onMouseEnter={() => setActiveIndex(index)} onMouseDown={event => event.preventDefault()} onClick={() => selectAirport(airport)}><b>{airport.code}</b><span>{airport.city}, {airport.country}<small>{airport.name}</small></span></button>)}</div>}
  <small className="field-hint">{value.length===3 && /^[A-Z]{3}$/.test(value) ? selectedAirportLabel : "Select an airport to see its full name and country."}</small>
  {value.length===3 && /^[A-Z]{3}$/.test(value) && <button type="button" className="nearby-airport-trigger" onClick={loadNearbyAirports} disabled={nearbyLoading}>{nearbyLoading ? "Finding nearby airports…" : "＋ Find alternative airports within 250 km"}</button>}
  {nearbyOpen && <div className="nearby-airport-panel"><div className="nearby-airport-heading"><strong>Nearby airport alternatives</strong><button type="button" className="text-link" onClick={() => setNearbyOpen(false)}>Close</button></div>{nearbyLoading ? <p className="muted small">Calculating nearby scheduled-service airports…</p> : nearbyItems.length ? nearbyItems.map(airport => <button type="button" className="nearby-airport-option" key={airport.code} onClick={() => selectAirport(airport)}><span><b>{airport.code}</b><strong>{airport.city}, {airport.country}</strong><small>{airport.name}</small></span><em>{airport.distanceKm} km</em></button>) : <p className="muted small">No nearby airports with scheduled-service coordinates were found in the current directory.</p>}</div>}
 </div>;
}
