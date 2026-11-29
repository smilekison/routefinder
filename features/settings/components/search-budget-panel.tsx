"use client";

import { useEffect, useState } from "react";
import { Gauge, ShieldCheck, Zap } from "lucide-react";
import {
  SEARCH_PROFILES,
  type SearchProfile,
} from "@/features/settings/lib/search-budget";

const STORAGE_KEY = "routefinder.search-profile.v1";

export function SearchBudgetPanel() {
  const [profile, setProfile] = useState<SearchProfile>("economy");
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
        <span className="search-budget-default"><ShieldCheck size={14} /> Local preference</span>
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
        {saved ? "Search profile saved in this browser. Apply the matching server environment values to activate request limits." : "Profile preferences stay on this device."}
        <code>ROUTEFINDER_SEARCH_PROFILE={profile}</code>
        <code>ROUTEFINDER_SEARCH_CACHE_TTL_SECONDS={Number(cacheMinutes) * 60}</code>
      </div>
      <p className="search-budget-disclaimer">Search estimates are approximate, not a provider billing quote. Actual upstream requests depend on provider, origins, routes, connection exploration and retries. Local airport/directory lookups do not consume live fare quota.</p>
    </div>
  );
}
