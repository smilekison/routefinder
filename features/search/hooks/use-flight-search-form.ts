"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ROUTE_SEARCH_STORAGE_KEY } from "@/features/shared/constants";
import { toLocalDateInput, addDays } from "@/features/shared/utils/dates";
import { isAirportCode, parseAirportCodes } from "@/features/shared/utils/airports";
import type { SearchRequest } from "@/lib/types";
export function useFlightSearchForm() {
 const router = useRouter();
 const today = toLocalDateInput();
 const [origins,setOrigins] = useState(["KTM","PKR"]);
 const [destination,setDestination] = useState("PLQ");
 const [departureDate,setDepartureDate] = useState(addDays(today,45));
 const [returnDate,setReturnDate] = useState(addDays(today,52));
 const [tripType,setTripType] = useState<"one_way"|"round_trip">("one_way");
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
 function submit() {
  const cleanOrigins = [...new Set(origins.flatMap(parseAirportCodes))];
  const cleanDestination = destination.trim().toUpperCase();
  if (!cleanOrigins.length || !isAirportCode(cleanDestination)) { setError("Enter valid IATA airport codes or select an airport."); return; }
  if (!departureDate || departureDate < today) { setError("Choose a valid future departure date."); return; }
  if (tripType === "round_trip" && (!returnDate || returnDate < departureDate)) { setError("Return date must not precede departure."); return; }
  const included = airlinesInclude.split(",").map(x => x.trim().toUpperCase()).filter(Boolean);
  const excluded = airlinesExclude.split(",").map(x => x.trim().toUpperCase()).filter(Boolean);
  if ([...included,...excluded].some(code => !/^[A-Z0-9]{2}$/.test(code))) { setError("Airline filters must use two-character airline codes, separated by commas."); return; }
  if (included.some(code => excluded.includes(code))) { setError("An airline cannot be both included and excluded."); return; }
  const request: SearchRequest = {
   origins: cleanOrigins, destination: cleanDestination, departureDate,
   returnDate: tripType === "round_trip" ? returnDate : undefined, tripType,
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
 return { state: { origins,destination,departureDate,returnDate,tripType,adults,checkedBags,carryOnBags,cabinClass,maxStops,currency,allowSelfTransfer,maxPrice,minConnectionHours,airlinesInclude,airlinesExclude,error,today }, actions: { setOrigins,setDestination,setDepartureDate,setReturnDate,setTripType,setAdults,setCheckedBags,setCarryOnBags,setCabinClass,setMaxStops,setCurrency,setAllowSelfTransfer,setMaxPrice,setMinConnectionHours,setAirlinesInclude,setAirlinesExclude,submit } };
}
