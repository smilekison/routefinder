"use client";
import { useEffect, useMemo, useState } from "react";
import { useDebouncedValue } from "@/features/shared/hooks/use-debounced-value";
import { findCommonAirports } from "@/features/search/lib/common-airports";
import type { Airport } from "@/lib/types";
export function AirportAutocomplete({label,value,onChange}:{label:string;value:string;onChange:(v:string)=>void}) {
 const [query,setQuery] = useState(value);
 const [remoteItems,setRemoteItems] = useState<Airport[]>([]);
 const [open,setOpen] = useState(false);
 const [loading,setLoading] = useState(false);
 const debouncedQuery = useDebouncedValue(query,250);
 useEffect(() => { setQuery(value); },[value]);
 const localItems = useMemo(() => findCommonAirports(query),[query]);
 useEffect(() => {
  const term = debouncedQuery.trim();
  if (term.length < 2) { setRemoteItems([]); return; }
  const controller = new AbortController();
  let active = true;
  setLoading(true);
  fetch("/api/airports?q="+encodeURIComponent(term)+"&limit=8",{signal:controller.signal,cache:"no-store"})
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
 function selectAirport(airport: Airport) { setQuery(airport.code); onChange(airport.code); setOpen(false); }
 return <div className="field airport-picker">
  <label>{label}</label>
  <input role="combobox" aria-autocomplete="list" aria-expanded={open && items.length>0} aria-controls="airport-options" value={query} onChange={event => { const next = event.target.value.toUpperCase(); setQuery(next); onChange(next); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => window.setTimeout(() => setOpen(false),120)} placeholder="Search city or airport" autoComplete="off"/>
  {open && (items.length>0 || loading) && <div className="airport-options" id="airport-options" role="listbox">{loading && <div className="airport-option muted">Checking live airport data…</div>}{items.map(airport => <button type="button" role="option" aria-selected={airport.code===value} className="airport-option" key={airport.code} onMouseDown={event => event.preventDefault()} onClick={() => selectAirport(airport)}><b>{airport.code}</b><span>{airport.city}, {airport.country}<small>{airport.name}</small></span></button>)}</div>}
  <small className="field-hint">{value.length===3 && /^[A-Z]{3}$/.test(value) ? "Selected airport code: "+value : "Choose a suggested airport or enter its three-letter IATA code."}</small>
 </div>;
}
