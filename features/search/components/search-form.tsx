"use client";

import { useState } from "react";
import { AirportAutocomplete } from "./airport-autocomplete";
import { useFlightSearchForm } from "@/features/search/hooks/use-flight-search-form";
import { AIRPORT_SEED_COUNTRIES } from "@/features/search/lib/airport-seed";
import { useAirportLabels } from "@/features/search/hooks/use-airport-labels";
import { InlineAlert } from "@/features/shared/components/inline-alert";
import { TooltipNote } from "@/features/shared/components/tooltip-note";

export function SearchForm() {
 const { state:s, actions:a } = useFlightSearchForm();
 const [advancedOpen,setAdvancedOpen] = useState(false);
 const airportLabel = useAirportLabels([...s.origins, ...s.destinationAirports]);
 const airportCountries = AIRPORT_SEED_COUNTRIES;
 const origin = s.origins[0] ?? "";

 return <div className="search-panel simplified-search">
  <div className="mode-tabs" role="group" aria-label="Trip type">
   <button type="button" className={s.tripType === "one_way" ? "selected" : ""} aria-pressed={s.tripType === "one_way"} onClick={() => a.setTripType("one_way")}>One way</button>
   <button type="button" className={s.tripType === "round_trip" ? "selected" : ""} aria-pressed={s.tripType === "round_trip"} onClick={() => a.setTripType("round_trip")}>Round trip</button>
   <button type="button" className={s.tripType === "multi_city" ? "selected" : ""} aria-pressed={s.tripType === "multi_city"} onClick={() => a.setTripType("multi_city")}>Multi-city</button>
  </div>

  {s.tripType === "multi_city" ? <section className="multi-city-builder">
   <div className="planner-section-heading"><div><strong>Build your multi-city journey</strong><small>Add your destinations and departure dates in order.</small></div><span className="status-pill">{s.multiCityLegs.length}/6 legs</span></div>
   {s.multiCityLegs.map((leg,index) => <div className="multi-city-leg" key={index}>
    <div className="multi-city-leg-heading"><strong>FLIGHT {index+1}</strong>{s.multiCityLegs.length>2 && <button type="button" className="text-link" onClick={() => a.removeLeg(index)}>Remove</button>}</div>
    <div className="form-grid">
     <AirportAutocomplete label="FROM" value={leg.origin} onChange={value => a.updateLeg(index,{origin:value})}/>
     <AirportAutocomplete label="TO" value={leg.destination} onChange={value => a.updateLeg(index,{destination:value})}/>
     <div className="field"><label htmlFor={"multi-date-"+index}>DEPARTURE DATE</label><input id={"multi-date-"+index} type="date" min={index===0 ? s.today : s.multiCityLegs[index-1]?.departureDate ?? s.today} value={leg.departureDate} onChange={event => a.updateLeg(index,{departureDate:event.target.value})}/></div>
    </div>
   </div>)}
   {s.multiCityLegs.map((leg,index) => index>0 && s.multiCityLegs[index-1].destination!==leg.origin ? <div className="multi-city-transfer-note" key={"transfer-"+index}> <strong>Transfer between airports or cities</strong><span>Flight {index} arrives at {s.multiCityLegs[index-1].destination}, but this flight departs from {leg.origin}. RouteFinder cannot assume a transfer is included; arrange ground transport and allow enough time.</span></div> : null)}
   <button className="btn secondary" type="button" onClick={a.addLeg} disabled={s.multiCityLegs.length>=6}>+ Add another flight</button>
   <div className="form-grid multi-city-traveller-fields">
    <div className="field"><label htmlFor="multi-adults">TRAVELLERS</label><select id="multi-adults" value={s.adults} onChange={event=>a.setAdults(Number(event.target.value))}>{Array.from({length:9},(_,i)=>i+1).map(n=><option key={n} value={n}>{n} {n===1?"adult":"adults"}</option>)}</select></div>
    <div className="field"><label htmlFor="multi-cabin">CABIN CLASS</label><select id="multi-cabin" value={s.cabinClass} onChange={event=>a.setCabinClass(event.target.value)}><option value="economy">Economy</option><option value="premium_economy">Premium economy</option><option value="business">Business</option><option value="first">First</option></select></div>
   </div>
  </section> : <div className="simple-route-grid">
   <AirportAutocomplete label="FROM" value={origin} onChange={value => {a.setOrigins([value]);a.setOriginCountry("");}}/>
   <div className="route-swap-wrap"><button type="button" className="route-swap-button" aria-label="Swap departure and destination" title="Swap airports" onClick={() => {a.setOrigins([s.destination]);a.setDestination(origin);a.setOriginCountry("");a.chooseDestinationCountry("");}}>⇄</button></div>
   <AirportAutocomplete label="TO" value={s.destination} onChange={value => {a.setDestination(value);a.setDestinationAirports([]);a.chooseDestinationCountry("");}}/>
   <div className="field"><label htmlFor="flight-departure">DEPARTURE</label><input id="flight-departure" type="date" min={s.today} value={s.departureDate} onChange={event => a.setDepartureDate(event.target.value)}/></div>
   {s.tripType === "round_trip" && <div className="field"><label htmlFor="flight-return">RETURN</label><input id="flight-return" type="date" min={s.departureDate} value={s.returnDate} onChange={event => a.setReturnDate(event.target.value)}/></div>}
   <div className="field"><label htmlFor="flight-adults">TRAVELLERS</label><select id="flight-adults" value={s.adults} onChange={event => a.setAdults(Number(event.target.value))}>{Array.from({length:9},(_,i) => i+1).map(n => <option key={n} value={n}>{n} {n===1?"adult":"adults"}</option>)}</select></div>
   <div className="field"><label htmlFor="flight-cabin">CABIN CLASS</label><select id="flight-cabin" value={s.cabinClass} onChange={event => a.setCabinClass(event.target.value)}><option value="economy">Economy</option><option value="premium_economy">Premium economy</option><option value="business">Business</option><option value="first">First</option></select></div>
  </div>}

  <details className="advanced-search" open={advancedOpen} onToggle={event => setAdvancedOpen(event.currentTarget.open)}>
   <summary><span><strong>Advanced search</strong><small>More airports, baggage, stops, budget and airline preferences</small></span><span className="advanced-chevron">⌄</span></summary>
   {s.tripType !== "multi_city" && <div className="advanced-search-section">
    <h3>Airport options</h3>
    <div className="form-grid">
     <div className="field"><label htmlFor="origin-country">DEPARTURE COUNTRY</label><select id="origin-country" value={s.originCountry} onChange={event => a.chooseOriginCountry(event.target.value)}><option value="">Choose manually</option>{airportCountries.map(country => <option key={country}>{country}</option>)}</select><small className="field-hint">{s.originCountry ? "Searching airports in "+s.originCountry : "Search from multiple airports in a country."}</small></div>
     <div className="field"><label htmlFor="destination-country">DESTINATION COUNTRY</label><select id="destination-country" value={s.destinationCountry} onChange={event => a.chooseDestinationCountry(event.target.value)}><option value="">Choose manually</option>{airportCountries.map(country => <option key={country}>{country}</option>)}</select><small className="field-hint">{s.destinationCountry ? "Searching airports in "+s.destinationCountry : "Compare airports across a country."}</small></div>
     <div className="field"><label htmlFor="extra-origins">ALTERNATIVE DEPARTURE AIRPORTS</label><input id="extra-origins" value={s.origins.slice(1).join(",")} onChange={event => {a.setOrigins([origin,...event.target.value.toUpperCase().split(",").map(code=>code.trim()).filter(Boolean)].slice(0,5));a.setOriginCountry("");}} placeholder="e.g. PKR, BWA"/><small className="field-hint">Optional airport codes, separated by commas.</small></div>
     <div className="field"><label htmlFor="destination-airport-list">ALTERNATIVE ARRIVAL AIRPORTS</label><input id="destination-airport-list" value={s.destinationAirports.join(",")} onChange={event => {const codes=[...new Set(event.target.value.toUpperCase().split(",").map(code=>code.trim()).filter(code=>/^[A-Z]{3}$/.test(code)))].slice(0,8);a.setDestinationAirports(codes);if(codes[0])a.setDestination(codes[0]);a.chooseDestinationCountry("");}} placeholder="e.g. LAX, SFO, SEA"/><small className="field-hint">Compare up to eight arrival airports.</small></div>
     {s.destinationAirports.length>0 && <div className="country-airport-summary"><strong>Arrival airports</strong><span>{s.destinationAirports.map(airportLabel).join(" · ")}</span></div>}
    </div>
   </div>}
   <div className="advanced-search-section">
    <h3>Flight preferences</h3>
    <div className="form-grid">
     <div className="field"><label htmlFor="flight-bags">CHECKED BAGS / PERSON</label><select id="flight-bags" value={s.checkedBags} onChange={event => a.setCheckedBags(Number(event.target.value))}>{[0,1,2,3].map(n => <option key={n} value={n}>{n}</option>)}</select></div>
     <div className="field"><label htmlFor="flight-carry">CARRY-ON / PERSON</label><select id="flight-carry" value={s.carryOnBags} onChange={event => a.setCarryOnBags(Number(event.target.value))}>{[0,1,2].map(n => <option key={n} value={n}>{n}</option>)}</select></div>
     <div className="field"><label htmlFor="flight-stops">MAXIMUM STOPS</label><select id="flight-stops" value={s.maxStops} onChange={event => a.setMaxStops(event.target.value)}><option value="any">Any</option><option value="0">Nonstop</option><option value="1">1 stop</option><option value="2">2 stops</option></select></div>
     <div className="field"><label htmlFor="flight-price">MAXIMUM PRICE · {s.currency}</label><input id="flight-price" type="number" min="1" value={s.maxPrice} onChange={event => a.setMaxPrice(event.target.value)} placeholder="No limit"/></div>
     <div className="field"><label htmlFor="flight-buffer">MINIMUM SELF-TRANSFER BUFFER</label><select id="flight-buffer" value={s.minConnectionHours} onChange={event => a.setMinConnectionHours(Number(event.target.value))}>{[2,3,4,5,6,8,10,12].map(n => <option key={n} value={n}>{n} hours</option>)}</select></div>
     <div className="field"><label htmlFor="flight-currency">CURRENCY</label><select id="flight-currency" value={s.currency} onChange={event => a.setCurrency(event.target.value)}><option>EUR</option><option>USD</option><option>GBP</option></select></div>
     <div className="field"><label htmlFor="flight-include">INCLUDE AIRLINES</label><input id="flight-include" value={s.airlinesInclude} onChange={event => a.setAirlinesInclude(event.target.value)} placeholder="TK, QR, LH"/></div>
     <div className="field"><label htmlFor="flight-exclude">EXCLUDE AIRLINES</label><input id="flight-exclude" value={s.airlinesExclude} onChange={event => a.setAirlinesExclude(event.target.value)} placeholder="W6, FR"/></div>
    </div>
    {s.tripType !== "multi_city" && <div className="toggle-row"><label><input type="checkbox" checked={s.allowSelfTransfer} onChange={event => a.setAllowSelfTransfer(event.target.checked)}/> Include self-transfer and multi-hop combinations</label></div>}
   </div>
  </details>

  {s.error && <InlineAlert tone="error">{s.error}</InlineAlert>}
  <div className="search-submit-row"><button className="btn" type="button" onClick={a.submit}>Search flights <span aria-hidden="true">→</span></button><span>Compare fares, travel time and connection options.</span></div>
  <TooltipNote>Prices and availability must be confirmed with the seller. Separate tickets are not protected connections. Check baggage, transit permission and transfer requirements before booking.</TooltipNote>
 </div>;
}
