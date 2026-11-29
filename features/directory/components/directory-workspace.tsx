"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Plane, Building2, ExternalLink, Filter } from "lucide-react";
import type { Airport } from "@/lib/types";
import { AIRLINE_DIRECTORY, AIRLINE_COUNTRIES, findAirlines, type Airline } from "@/features/directory/lib/airline-directory";

type DirectoryTab = "airports" | "airlines";
type AllianceFilter = Airline["alliance"] | "All";

export function DirectoryWorkspace() {
  const [tab, setTab] = useState<DirectoryTab>("airports");
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("All countries");
  const [alliance, setAlliance] = useState<AllianceFilter>("All");
  const [airportPage, setAirportPage] = useState(1);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [airportTotal, setAirportTotal] = useState(0);
  const [airportCountries, setAirportCountries] = useState<string[]>([]);
  const [airportLoading, setAirportLoading] = useState(false);
  const [airportError, setAirportError] = useState("");
  const pageSize = 50;
  useEffect(() => {
    if (tab !== "airports") return;
    const controller = new AbortController();
    const params = new URLSearchParams({ mode: "directory", q: query, limit: String(pageSize), offset: String((airportPage - 1) * pageSize) });
    if (country !== "All countries") params.set("country", country);
    setAirportLoading(true);
    setAirportError("");
    fetch("/api/airports?" + params.toString(), { signal: controller.signal })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Airport directory could not be loaded.");
        return data;
      })
      .then(data => {
        setAirports(Array.isArray(data.airports) ? data.airports : []);
        setAirportTotal(Number(data.total) || 0);
        setAirportCountries(Array.isArray(data.countries) ? data.countries : []);
      })
      .catch(error => {
        if (error instanceof Error && error.name !== "AbortError") setAirportError(error.message);
      })
      .finally(() => { if (!controller.signal.aborted) setAirportLoading(false); });
    return () => controller.abort();
  }, [tab, query, country, airportPage]);
  const airlines = useMemo(() => findAirlines(query, { country: country === "All countries" ? undefined : country, alliance, limit: 200 }), [query, country, alliance]);
  const airportPageCount = Math.max(1, Math.ceil(airportTotal / pageSize));
  const countries = tab === "airports" ? airportCountries : AIRLINE_COUNTRIES;
  const total = tab === "airports" ? airportTotal : airlines.length;

  function switchTab(next: DirectoryTab) {
    setTab(next);
    setQuery("");
    setCountry("All countries");
    setAlliance("All");
    setAirportPage(1);
  }

  return <div className="directory-workspace">
    <div className="directory-intro">
      <div className="directory-intro-icon"><Plane size={22}/></div>
      <div><strong>Explore the aviation network</strong><p>Look up airport identities, airline codes, home countries and official airline websites. Reference data helps plan searches; it does not confirm routes or operating schedules.</p></div>
    </div>
    <div className="directory-toolbar">
      <div className="directory-tabs" role="tablist" aria-label="Directory type">
        <button type="button" role="tab" aria-selected={tab === "airports"} className={tab === "airports" ? "active" : ""} onClick={() => switchTab("airports")}><Plane size={15}/> Airports <span>{airportTotal.toLocaleString()}</span></button>
        <button type="button" role="tab" aria-selected={tab === "airlines"} className={tab === "airlines" ? "active" : ""} onClick={() => switchTab("airlines")}><Building2 size={15}/> Airlines <span>{AIRLINE_DIRECTORY.length}</span></button>
      </div>
      <div className="directory-filters">
        <label className="directory-search"><Search size={16}/><input value={query} onChange={event => { setQuery(event.target.value); setAirportPage(1); }} placeholder={tab === "airports" ? "Search airport, city, country or IATA code" : "Search airline, IATA / ICAO code or country"} aria-label="Search directory"/></label>
        <label className="directory-select"><Filter size={14}/><select value={country} onChange={event => { setCountry(event.target.value); setAirportPage(1); }} aria-label="Filter by country"><option>All countries</option>{countries.map(item => <option key={item}>{item}</option>)}</select></label>
        {tab === "airlines" && <label className="directory-select"><select value={alliance} onChange={event => setAlliance(event.target.value as AllianceFilter)} aria-label="Filter by airline alliance"><option>All</option><option>Star Alliance</option><option>oneworld</option><option>SkyTeam</option><option>Independent</option></select></label>}
      </div>
      <div className="directory-result-count"><strong>{total.toLocaleString()}</strong> {tab} found <span>·</span> {country === "All countries" ? "Worldwide reference" : country}</div>
    </div>
    {tab === "airports" ? <div className="directory-table-wrap"><table className="directory-table"><thead><tr><th>Airport</th><th>City</th><th>Country</th><th>IATA</th></tr></thead><tbody>
      {airports.map(airport => <tr key={airport.code}><td><strong>{airport.name}</strong></td><td>{airport.city}</td><td>{airport.country}</td><td><span className="directory-code">{airport.code}</span></td></tr>)}
    </tbody></table>{airportLoading && <div className="directory-empty">Loading airport reference data…</div>}{airportError && <div className="directory-empty" role="alert">{airportError}</div>}{!airportLoading && !airportError && airportTotal === 0 && <div className="directory-empty">No airports match your search. Try a city, country or IATA code.</div>}{airportTotal > pageSize && <div className="directory-pagination"><span>Showing {(airportPage - 1) * pageSize + 1}–{Math.min(airportPage * pageSize, airportTotal)} of {airportTotal.toLocaleString()} airports</span><div><button type="button" className="btn secondary" disabled={airportPage === 1} onClick={() => setAirportPage(page => Math.max(1, page - 1))}>Previous</button><strong>Page {airportPage} of {airportPageCount}</strong><button type="button" className="btn secondary" disabled={airportPage === airportPageCount} onClick={() => setAirportPage(page => Math.min(airportPageCount, page + 1))}>Next</button></div></div>}</div>
    : <div className="directory-airline-grid">{airlines.map(airline => <article className="directory-airline-card" key={airline.iata}>
      <div className="directory-airline-top"><span className="directory-code">{airline.iata}</span><span className="directory-alliance">{airline.alliance}</span></div>
      <strong>{airline.name}</strong><span className="muted small">{airline.country} · ICAO {airline.icao}</span>
      <a href={airline.website} target="_blank" rel="noopener noreferrer">Official website <ExternalLink size={13}/></a>
    </article>)}
    {airlines.length === 0 && <div className="directory-empty">No airlines match your filters. Try another name, code or country.</div>}</div>}
    <p className="directory-disclaimer">Airport records are sourced from a public scheduled-service reference dataset and may be incomplete or out of date. Airline records are a curated selection, not a complete operational registry. Codes, names, alliance membership and official websites can change. Always confirm details with the airline or airport before travel.</p>
  </div>;
}
