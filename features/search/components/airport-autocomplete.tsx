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
 const debouncedQuery = useDebouncedValue(query,250);
 useEffect(() => { setQuery(value); },[value]);
 useEffect(() => { setActiveIndex(-1); },[query]);
 const localItems = useMemo(() => findCommonAirports(query),[query]);
 useEffect(() => {
  const term = debouncedQuery.trim();
  setRemoteItems([]);
  if (term.length < 2) { setLoading(false); return; }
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
 const selectedAirport = items.find(airport => airport.code === value.trim().toUpperCase());
 const selectedAirportLabel = selectedAirport ? selectedAirport.city + " — " + selectedAirport.name + ", " + selectedAirport.country + " (" + selectedAirport.code + ")" : formatAirportLabel(value);
 function selectAirport(airport: Airport) { setQuery(airport.code); onChange(airport.code); setOpen(false); }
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
 </div>;
}
