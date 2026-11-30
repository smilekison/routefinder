"use client";
import { useEffect, useState } from "react";
import { getProviderStatus, type ProviderStatus } from "../lib/provider-status";
import { StatusPill } from "@/features/shared/components/status-pill";
export function ProviderStatusPanel() {
 const [status,setStatus] = useState<ProviderStatus | null>(null);
 const [error,setError] = useState("");
 useEffect(() => { let active = true; getProviderStatus().then(value => { if(active) setStatus(value); }).catch(cause => { if(active) setError(cause instanceof Error ? cause.message : "Status unavailable"); }); return () => { active = false; }; }, []);
 if (error) return <div className="inline-alert alert-warning">{error}</div>;
 if (!status) return <div className="muted small">Checking provider configuration…</div>;
 return <div className="provider-status-card"><div><span className="eyebrow">CURRENT SEARCH MODE</span><h3>{status.mode === "live" ? "Live provider connected" : status.mode === "demo" ? "Demo mode ready" : "Provider not configured"}</h3><p>{status.mode === "live" ? "Search requests are routed through your configured server-side provider." : status.mode === "demo" ? "You can test the complete search and comparison flow with illustrative sample itineraries." : "Add a provider key to enable live flight data."}</p></div><StatusPill tone={status.mode === "live" ? "success" : status.mode === "demo" ? "info" : "warning"}>{status.provider}</StatusPill></div>;
}
