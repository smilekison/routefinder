"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import type { SearchRequest } from "@/lib/types";
import { ROUTE_SEARCH_STORAGE_KEY } from "@/features/shared/constants";
import { addDays } from "@/features/shared/utils/dates";

export function DemoSearchLauncher() {
  const router = useRouter();
  const [error, setError] = useState("");
  function launch() {
    setError("");
    const today = new Date().toISOString().slice(0, 10);
    const request: SearchRequest = {
      origins: ["KTM", "PKR"],
      destination: "PLQ",
      departureDate: addDays(today, 45),
      tripType: "round_trip",
      returnDate: addDays(today, 53),
      adults: 1,
      checkedBags: 1,
      carryOnBags: 1,
      cabinClass: "economy",
      minConnectionHours: 4,
      allowSelfTransfer: true,
      allowGround: false,
      currency: "EUR",
      demoMode: true
    };
    try {
      window.sessionStorage.setItem(ROUTE_SEARCH_STORAGE_KEY, JSON.stringify(request));
      router.push("/results");
    } catch {
      setError("Your browser blocked session storage. Open Search flights and submit a search instead.");
    }
  }
  return <div className="demo-launcher">
    <button className="btn demo-launcher-button" type="button" onClick={launch}><Sparkles size={16}/> Try a sample journey <ArrowRight size={16}/></button>
    {error && <p className="error-text" role="alert">{error}</p>}
    <small>Instant sample results · no API key or account required</small>
  </div>;
}
