"use client";
import { useEffect, useState } from "react";
import { AirportAutocomplete } from "./airport-autocomplete";
import { useFlightSearchForm } from "@/features/search/hooks/use-flight-search-form";
import { AIRPORT_SEED_COUNTRIES } from "@/features/search/lib/airport-seed";
import { useAirportLabels } from "@/features/search/hooks/use-airport-labels";
import { InlineAlert } from "@/features/shared/components/inline-alert";
import { TooltipNote } from "@/features/shared/components/tooltip-note";

export function SearchForm() {
 const { state:s, actions:a } = useFlightSearchForm();
 const [airportCountries,setAirportCountries] = useState<string[]>(AIRPORT_SEED_COUNTRIES);
 const airportLabel = useAirportLabels([...s.origins, ...s.destinationAirports]);
 useEffect(() => {
  const controller = new AbortController();
  fetch("/api/airports?mode=directory&limit=1",{signal:controller.signal})
   .then(response => response.ok ? response.json() : Promise.reject(new Error("Country directory unavailable")))
   .then(data => { if(Array.isArray(data.countries)) setAirportCountries(data.countries); })
   .catch(() => undefined);
  return () => controller.abort();
 },[]);
 return <div className="search-panel">
  <div className="mode-tabs" role="group" aria-label="Trip type">
   <button type="button" className={s.tripType === "one_way" ? "selected" : ""} aria-pressed={s.tripType === "one_way"} onClick={() => a.setTripType("one_way")}>One way</button>
   <button type="button" className={s.tripType === "round_trip" ? "selected" : ""} aria-pressed={s.tripType === "round_trip"} onClick={() => a.setTripType("round_trip")}>Round trip</button>
   <button type="button" className={s.tripType === "multi_city" ? "selected" : ""} aria-pressed={s.tripType === "multi_city"} onClick={() => a.setTripType("multi_city")}>Multi-city</button>
  </div>
  {s.tripType === "multi_city" ? <section className="multi-city-builder">
   <div className="planner-section-heading"><div><strong>Build your multi-city journey</strong><small>Add up to six flight legs. Each leg can have its own city and date.</small></div><span className="status-pill">{s.multiCityLegs.length}/6 legs</span></div>
   {s.multiCityLegs.map((leg,index) => <div className="multi-city-leg" key={index}>
    <div className="multi-city-leg-heading"><strong>FLIGHT {index+1}</strong>{s.multiCityLegs.length>2 && <button type="button" className="text-link" onClick={() => a.removeLeg(index)}>Remove leg</button>}</div>
    <div className="form-grid">
     <AirportAutocomplete label="FROM · DEPARTURE AIRPORT" value={leg.origin} onChange={value => a.updateLeg(index,{origin:value})}/>
     <AirportAutocomplete label="TO · ARRIVAL AIRPORT" value={leg.destination} onChange={value => a.updateLeg(index,{destination:value})}/>
     <div className="field"><label htmlFor={"multi-date-"+index}>DEPARTURE DATE</label><input id={"multi-date-"+index} type="date" min={index===0 ? s.today : s.multiCityLegs[index-1]?.departureDate ?? s.today} value={leg.departureDate} onChange={event => a.updateLeg(index,{departureDate:event.target.value})}/></div>
    </div>
   </div>)}
   <button className="btn secondary" type="button" onClick={a.addLeg} disabled={s.multiCityLegs.length>=6}>+ Add another flight leg</button>
  </section> : <div className="form-grid">
   <div className="field country-picker"><label htmlFor="origin-country">ORIGIN COUNTRY · OPTIONAL</label><select id="origin-country" value={s.originCountry} onChange={event => a.chooseOriginCountry(event.target.value)}><option value="">Choose airports manually</option>{airportCountries.map(country => <option key={country}>{country}</option>)}</select><small className="field-hint">{s.countryLookupLoading ? "Finding scheduled-service airports…" : s.originCountry ? "Using up to five listed airports in "+s.originCountry : "Select a country to search from several airports."}</small></div>
   <div className="field country-picker"><label htmlFor="destination-country">DESTINATION COUNTRY · OPTIONAL</label><select id="destination-country" value={s.destinationCountry} onChange={event => a.chooseDestinationCountry(event.target.value)}><option value="">Choose a destination country</option>{airportCountries.map(country => <option key={country}>{country}</option>)}</select><small className="field-hint">{s.destinationCountry ? "Searching up to five listed airports in "+s.destinationCountry : "Search multiple airports across a destination country."}</small></div>
   <div><AirportAutocomplete label="FROM · DEPARTURE AIRPORT" value={s.origins[0] ?? ""} onChange={value => {a.setOrigins([value]);a.setOriginCountry("");}}/><small className="muted">Additional departure airports: {s.origins.slice(1).map(formatAirportLabel).join(" · ") || "none"}</small><input className="compact-input" value={s.origins.slice(1).join(",")} onChange={event => {a.setOrigins([s.origins[0] ?? "",...event.target.value.toUpperCase().split(",").map(code=>code.trim()).filter(Boolean)].slice(0,5));a.setOriginCountry("");}} placeholder="Add airport codes: DEL, BWA" aria-label="Additional departure airports"/></div>
   <AirportAutocomplete label="TO · DESTINATION AIRPORT" value={s.destination} onChange={value => {a.setDestination(value);a.setDestinationAirports([]);a.chooseDestinationCountry("");}}/>
   <div className="field destination-airport-list"><label htmlFor="destination-airport-list">DESTINATION AIRPORTS · OPTIONAL</label><input id="destination-airport-list" value={s.destinationAirports.join(",")} onChange={event => {const codes=[...new Set(event.target.value.toUpperCase().split(",").map(code=>code.trim()).filter(code=>/^[A-Z]{3}$/.test(code)))].slice(0,8);a.setDestinationAirports(codes);if(codes[0])a.setDestination(codes[0]);a.setDestinationCountry("");}} placeholder="Add airport codes: LAX, SFO, SEA"/><small className="field-hint">Enter up to eight airport codes to compare several arrival airports.</small></div>
   {s.destinationAirports.length>0 && <div className="country-airport-summary"><strong>Destination airports being searched</strong><span>{s.destinationAirports.map(formatAirportLabel).join(" · ")}</span></div>}
   <div className="field"><label htmlFor="flight-departure">DEPARTURE</label><input id="flight-departure" type="date" min={s.today} value={s.departureDate} onChange={event => a.setDepartureDate(event.target.value)}/></div>
   {s.tripType === "round_trip" && <div className="field"><label htmlFor="flight-return">RETURN</label><input id="flight-return" type="date" min={s.departureDate} value={s.returnDate} onChange={event => a.setReturnDate(event.target.value)}/></div>}
  </div>}
  <div className="form-grid">
   <div className="field"><label htmlFor="flight-adults">ADULTS</label><select id="flight-adults" value={s.adults} onChange={event => a.setAdults(Number(event.target.value))}>{Array.from({length:9},(_,i) => i+1).map(n => <option key={n} value={n}>{n}</option>)}</select></div>
   <div className="field"><label htmlFor="flight-bags">CHECKED BAGS / PERSON</label><select id="flight-bags" value={s.checkedBags} onChange={event => a.setCheckedBags(Number(event.target.value))}>{[0,1,2,3].map(n => <option key={n} value={n}>{n}</option>)}</select></div>
   <div className="field"><label htmlFor="flight-carry">CARRY-ON / PERSON</label><select id="flight-carry" value={s.carryOnBags} onChange={event => a.setCarryOnBags(Number(event.target.value))}>{[0,1,2].map(n => <option key={n} value={n}>{n}</option>)}</select></div>
   <div className="field"><label htmlFor="flight-cabin">CABIN</label><select id="flight-cabin" value={s.cabinClass} onChange={event => a.setCabinClass(event.target.value)}><option value="economy">Economy</option><option value="premium_economy">Premium economy</option><option value="business">Business</option><option value="first">First</option></select></div>
   <div className="field"><label htmlFor="flight-stops">MAX STOPS</label><select id="flight-stops" value={s.maxStops} onChange={event => a.setMaxStops(event.target.value)}><option value="any">Any</option><option value="0">Nonstop</option><option value="1">1 stop</option><option value="2">2 stops</option></select></div>
   <div className="field"><label htmlFor="flight-price">MAX PRICE · {s.currency}</label><input id="flight-price" type="number" min="1" value={s.maxPrice} onChange={event => a.setMaxPrice(event.target.value)} placeholder="No limit"/></div>
   <div className="field"><label htmlFor="flight-buffer">MIN SELF-TRANSFER BUFFER</label><select id="flight-buffer" value={s.minConnectionHours} onChange={event => a.setMinConnectionHours(Number(event.target.value))}>{[2,3,4,5,6,8,10,12].map(n => <option key={n} value={n}>{n} hours</option>)}</select></div>
   <div className="field"><label htmlFor="flight-include">INCLUDE AIRLINES</label><input id="flight-include" value={s.airlinesInclude} onChange={event => a.setAirlinesInclude(event.target.value)} placeholder="TK, QR, LH"/></div>
   <div className="field"><label htmlFor="flight-exclude">EXCLUDE AIRLINES</label><input id="flight-exclude" value={s.airlinesExclude} onChange={event => a.setAirlinesExclude(event.target.value)} placeholder="W6, FR"/></div>
   <div className="field"><label htmlFor="flight-currency">CURRENCY</label><select id="flight-currency" value={s.currency} onChange={event => a.setCurrency(event.target.value)}><option>EUR</option><option>USD</option><option>GBP</option></select></div>
  </div>
  {s.tripType !== "multi_city" && <div className="toggle-row"><label><input type="checkbox" checked={s.allowSelfTransfer} onChange={event => a.setAllowSelfTransfer(event.target.checked)}/> Discover multi-hop routes across global hubs</label></div>}
  {s.error && <InlineAlert tone="error">{s.error}</InlineAlert>}
  <button className="btn" type="button" onClick={a.submit}>Search flights and combinations →</button>
  <TooltipNote>Airport names and country are shown alongside IATA codes. Country search checks the airports in our current airport directory; multi-city legs are searched and priced separately. Separate tickets are not protected connections. Always check baggage, transit permission, terminal changes and transfer requirements.</TooltipNote>
 </div>;
}
