"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ROUTE_SEARCH_STORAGE_KEY } from "@/features/shared/constants";
import { toLocalDateInput, addDays } from "@/features/shared/utils/dates";
import { isAirportCode, parseAirportCodes } from "@/features/shared/utils/airports";
import type { MultiCityLeg, SearchRequest } from "@/lib/types";

export function useFlightSearchForm() {
 const router = useRouter();
 const today = toLocalDateInput();
 const [origins,setOrigins] = useState<string[]>([]);
 const [destination,setDestination] = useState("");
 const [departureDate,setDepartureDate] = useState(addDays(today,45));
 const [returnDate,setReturnDate] = useState(addDays(today,52));
 const [tripType,setTripType] = useState<SearchRequest["tripType"]>("one_way");
 const [multiCityLegs,setMultiCityLegs] = useState<MultiCityLeg[]>([]);
 const [originCountry,setOriginCountry] = useState("");
 const [destinationCountry,setDestinationCountry] = useState("");
 const [destinationAirports,setDestinationAirports] = useState<string[]>([]);
 const [adults,setAdults] = useState(1);
 const [checkedBags,setCheckedBags] = useState(1);
 const [carryOnBags,setCarryOnBags] = useState(1);
 const [cabinClass,setCabinClass] = useState("economy");
 const [maxStops,setMaxStops] = useState("any");
 const [currency,setCurrency] = useState("EUR");
 const [allowSelfTransfer,setAllowSelfTransfer] = useState(true);
 const [maxPrice,setMaxPrice] = useState("");
 const [minConnectionHours,setMinConnectionHours] = useState(4);
 const [airlinesInclude,setAirlinesInclude] = useState("");
 const [airlinesExclude,setAirlinesExclude] = useState("");
 const [error,setError] = useState("");
 const [countryLookupLoading,setCountryLookupLoading] = useState(false);

 // The results page explicitly opens /search?edit=1 to restore the last search.
 useEffect(() => {
  if (new URLSearchParams(window.location.search).get("edit") !== "1") return;
  try {
   const raw = window.sessionStorage.getItem(ROUTE_SEARCH_STORAGE_KEY);
   if (!raw) return;
   const saved = JSON.parse(raw) as SearchRequest;
   setOrigins(Array.isArray(saved.origins) ? saved.origins : []);
   setDestination(saved.destination ?? "");
   setDepartureDate(saved.departureDate ?? addDays(today,45));
   setReturnDate(saved.returnDate ?? addDays(saved.departureDate ?? today,7));
   setTripType(saved.tripType ?? "one_way");
   setMultiCityLegs(Array.isArray(saved.multiCityLegs) ? saved.multiCityLegs : []);
   setDestinationAirports(Array.isArray(saved.destinationAirports) ? saved.destinationAirports : []);
   setAdults(saved.adults ?? 1);
   setCheckedBags(saved.checkedBags ?? 1);
   setCarryOnBags(saved.carryOnBags ?? 1);
   setCabinClass(saved.cabinClass ?? "economy");
   setMaxStops(saved.maxStops === undefined ? "any" : String(saved.maxStops));
   setCurrency(saved.currency ?? "EUR");
   setAllowSelfTransfer(saved.allowSelfTransfer ?? true);
   setMaxPrice(saved.maxPrice === undefined ? "" : String(saved.maxPrice));
   setMinConnectionHours(saved.minConnectionHours ?? 4);
   setAirlinesInclude((saved.airlinesInclude ?? []).join(", "));
   setAirlinesExclude((saved.airlinesExclude ?? []).join(", "));
   setError("");
  } catch {
   setError("Your previous search could not be restored. Please enter your journey again.");
  }
 }, [today]);

 function changeTripType(next: SearchRequest["tripType"]) {
  if (next === "multi_city" && multiCityLegs.length === 0) {
   const origin = origins[0] || "";
   const arrival = destination || "";
   const secondDate = returnDate >= departureDate ? returnDate : addDays(departureDate,7);
   setMultiCityLegs([
    { origin, destination: arrival, departureDate },
    { origin: arrival, destination: origin, departureDate: secondDate }
   ]);
  }
  setTripType(next);
 }
 async function getCountryAirportCodes(country: string): Promise<string[]> {
  const response = await fetch("/api/airports?"+new URLSearchParams({mode:"directory",country,limit:"5"}).toString());
  if (!response.ok) throw new Error("Could not load airports for "+country+". Please choose airports manually.");
  const data = await response.json();
  return Array.isArray(data.airports) ? data.airports.map((airport:{code:string})=>airport.code).filter((code:string)=>isAirportCode(code)) : [];
 }
 async function chooseOriginCountry(country: string) {
  setOriginCountry(country);
  if (!country) return;
  setCountryLookupLoading(true); setError("");
  try {
   const codes = await getCountryAirportCodes(country);
   if (codes.length) setOrigins(codes);
   else setError("No scheduled-service airports were found for "+country+". Choose airports manually.");
  } catch (cause) {
   setError(cause instanceof Error ? cause.message : "Country airport lookup failed.");
  } finally { setCountryLookupLoading(false); }
 }
 async function chooseDestinationCountry(country: string) {
  setDestinationCountry(country);
  if (!country) { setDestinationAirports([]); return; }
  setCountryLookupLoading(true); setError("");
  try {
   const codes = await getCountryAirportCodes(country);
   setDestinationAirports(codes);
   if (codes.length) setDestination(codes[0]);
   else setError("No scheduled-service airports were found for "+country+". Choose a destination airport manually.");
  } catch (cause) {
   setError(cause instanceof Error ? cause.message : "Country airport lookup failed.");
  } finally { setCountryLookupLoading(false); }
 }
 function updateLeg(index: number, patch: Partial<MultiCityLeg>) {
  setMultiCityLegs(current => current.map((leg,i) => {
   if (i === index) return {...leg,...patch};
   // Keep the next leg connected when the user edits a destination that was
   // previously chained to it. Preserve an intentional different-airport transfer.
   if (i === index + 1 && patch.destination && leg.origin === current[index].destination) {
    return {...leg,origin:patch.destination};
   }
   return leg;
  }));
 }
 function addLeg() {
  setMultiCityLegs(current => {
   if (current.length >= 6) return current;
   const previous = current[current.length-1];
   return [...current,{origin:previous.destination,destination:"VNO",departureDate:addDays(previous.departureDate,3)}];
  });
 }
 function removeLeg(index: number) {
  setMultiCityLegs(current => current.length <= 2 ? current : current.filter((_,i) => i!==index));
 }

 function submit() {
  const cleanOrigins = [...new Set(origins.flatMap(parseAirportCodes))];
  const cleanDestination = destination.trim().toUpperCase();
  if (tripType === "multi_city") {
   if (multiCityLegs.length < 2 || multiCityLegs.length > 6) { setError("A multi-city trip needs between two and six flight legs."); return; }
   for (let i=0;i<multiCityLegs.length;i++) {
    const leg = multiCityLegs[i];
    if (!isAirportCode(leg.origin) || !isAirportCode(leg.destination) || leg.origin===leg.destination) { setError("Choose a valid departure and arrival airport for every leg."); return; }
    if (!leg.departureDate || leg.departureDate<today) { setError("Every multi-city flight needs a future departure date."); return; }
    if (i>0 && leg.departureDate<multiCityLegs[i-1].departureDate) { setError("Multi-city flight dates must follow the itinerary order."); return; }
   }
  } else {
   if (!cleanOrigins.length || !isAirportCode(cleanDestination)) { setError("Enter valid IATA airport codes or select an airport."); return; }
   if (destinationAirports.some(code => cleanOrigins.includes(code))) { setError("A destination airport cannot also be one of your departure airports."); return; }
   if (destinationAirports.length > 8) { setError("Choose no more than eight destination airports."); return; }
   if (!departureDate || departureDate < today) { setError("Choose a valid future departure date."); return; }
   if (tripType === "round_trip" && (!returnDate || returnDate < departureDate)) { setError("Return date must not precede departure."); return; }
  }
  const included = airlinesInclude.split(",").map(x => x.trim().toUpperCase()).filter(Boolean);
  const excluded = airlinesExclude.split(",").map(x => x.trim().toUpperCase()).filter(Boolean);
  if ([...included,...excluded].some(code => !/^[A-Z0-9]{2}$/.test(code))) { setError("Airline filters must use two-character airline codes, separated by commas."); return; }
  if (included.some(code => excluded.includes(code))) { setError("An airline cannot be both included and excluded."); return; }
  const firstLeg = multiCityLegs[0];
  const lastLeg = multiCityLegs[multiCityLegs.length-1];
  const request: SearchRequest = {
   origins: tripType === "multi_city" ? [firstLeg.origin] : cleanOrigins,
   destination: tripType === "multi_city" ? lastLeg.destination : cleanDestination,
   destinationAirports: tripType === "multi_city" || !destinationAirports.length ? undefined : destinationAirports,
   departureDate: tripType === "multi_city" ? firstLeg.departureDate : departureDate,
   returnDate: tripType === "round_trip" ? returnDate : undefined,
   tripType,
   multiCityLegs: tripType === "multi_city" ? multiCityLegs : undefined,
   adults, checkedBags, carryOnBags, cabinClass: cabinClass as SearchRequest["cabinClass"],
   maxStops: maxStops === "any" ? undefined : Number(maxStops) as 0|1|2,
   maxPrice: maxPrice ? Number(maxPrice) : undefined,
   minConnectionHours, airlinesInclude: included, airlinesExclude: excluded,
   allowSelfTransfer, allowGround: false, currency
  };
  setError("");
  sessionStorage.setItem(ROUTE_SEARCH_STORAGE_KEY,JSON.stringify(request));
  router.push("/results");
 }
 return { state: { origins,destination,departureDate,returnDate,tripType,multiCityLegs,originCountry,destinationCountry,destinationAirports,adults,checkedBags,carryOnBags,cabinClass,maxStops,currency,allowSelfTransfer,maxPrice,minConnectionHours,airlinesInclude,airlinesExclude,error,today,countryLookupLoading }, actions: { setOrigins,setDestination,setDepartureDate,setReturnDate,setTripType:changeTripType,setMultiCityLegs,updateLeg,addLeg,removeLeg,setOriginCountry,chooseOriginCountry,chooseDestinationCountry,setDestinationAirports,setAdults,setCheckedBags,setCarryOnBags,setCabinClass,setMaxStops,setCurrency,setAllowSelfTransfer,setMaxPrice,setMinConnectionHours,setAirlinesInclude,setAirlinesExclude,submit } };
}
