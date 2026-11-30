"use client";

import { useEffect, useState } from "react";
import { Gauge, ShieldCheck, Zap } from "lucide-react";
import {
  SEARCH_PROFILES,
  type SearchProfile,
} from "@/features/settings/lib/search-budget";

const STORAGE_KEY = "routefinder.search-profile.v1";

export function SearchBudgetPanel() {
  const [profile, setProfile] = useState<SearchProfile>("balanced");
  const [cacheMinutes, setCacheMinutes] = useState("15");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const value = window.localStorage.getItem(STORAGE_KEY);
      if (value === "economy" || value === "balanced" || value === "discovery") {
        setProfile(value);
      }
    } catch {
      // Storage may be disabled; the quota-saver default remains active.
    }
  }, []);

  function chooseProfile(next: SearchProfile) {
    setProfile(next);
    setSaved(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      setSaved(false);
      return;
    }
    setSaved(true);
  }

  const selected = SEARCH_PROFILES.find((item) => item.id === profile)!;

  return (
    <div className="search-budget-panel">
      <div className="search-budget-intro">
        <span className="search-budget-icon"><Gauge size={19} /></span>
        <div>
          <strong>Current profile: {selected.label}</strong>
          <p>{selected.description}</p>
        </div>
        <span className="search-budget-default"><ShieldCheck size={14} /> Browser preference</span>
      </div>
      <div className="search-profile-grid" role="group" aria-label="Search request profile">
        {SEARCH_PROFILES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={"search-profile-card" + (profile === item.id ? " active" : "")}
            aria-pressed={profile === item.id}
            onClick={() => chooseProfile(item.id)}
          >
            <span className="search-profile-title">{item.label}</span>
            <span className="search-profile-description">{item.description}</span>
            <small>{item.estimatedRequestRange}</small>
          </button>
        ))}
      </div>
      <div className="search-cache-setting">
        <div><strong><Zap size={15} /> Result reuse</strong><p>Configure how long identical live searches can reuse cached results. The value is a server environment setting, not changed by this browser control.</p></div>
        <label>
          <span>Suggested cache duration</span>
          <select value={cacheMinutes} onChange={(event) => setCacheMinutes(event.target.value)}>
            <option value="1">1 minute</option>
            <option value="5">5 minutes</option>
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="60">60 minutes</option>
          </select>
        </label>
      </div>
      <div className="search-budget-note" role="status">
        {saved ? "Browser preference saved. Server request limits are controlled by deployment environment variables." : "This control stores a local preference only; it does not change server quota settings."}
        <code>ROUTEFINDER_SEARCH_PROFILE={profile}</code>
        <code>ROUTEFINDER_SEARCH_CACHE_TTL_SECONDS={Number(cacheMinutes) * 60}</code>
        <button type="button" className="text-link" onClick={() => navigator.clipboard?.writeText(`ROUTEFINDER_SEARCH_PROFILE=${profile}\nROUTEFINDER_MAX_HUBS=${selected.maxHubs}\nROUTEFINDER_MAX_PROVIDER_CALLS=${profile === "economy" ? 8 : profile === "balanced" ? 32 : 100}\nROUTEFINDER_SEARCH_CACHE_TTL_SECONDS=${Number(cacheMinutes) * 60}\nENABLE_LIVE_AIRPORT_AUTOCOMPLETE=false\nNEXT_PUBLIC_LIVE_AIRPORT_AUTOCOMPLETE=false`)}>Copy server environment settings</button>
      </div>
      <p className="search-budget-disclaimer">To activate a profile, set ROUTEFINDER_SEARCH_PROFILE on the server. For two-ticket self-transfer discovery use balanced with ROUTEFINDER_MAX_HUBS=3. ROUTEFINDER_MAX_PROVIDER_CALLS caps all provider requests made by one search. Economy mode disables connection discovery. Search estimates are approximate, not a provider billing quote. Local airport/directory lookups do not consume live fare quota.</p>
    </div>
  );
}
