"use client";
import { useEffect, useState } from "react";
import { Shell } from "@/features/shared/components/app-shell";
import type { RouteOption } from "@/lib/types";
import { formatMoney, formatDuration } from "@/lib/engine/format";
import { getSavedRoutes, removeSavedRoute } from "@/features/saved/lib/saved-routes";
import { SavedEmptyState } from "@/features/saved/components/saved-empty-state";
import { PageHeading } from "@/features/shared/components/page-heading";
import { StatusPill } from "@/features/shared/components/status-pill";
export default function SavedPage() {
 const [items,setItems] = useState<RouteOption[]>([]);
 useEffect(() => setItems(getSavedRoutes()), []);
 function remove(id: string) { setItems(removeSavedRoute(id)); }
 return <Shell><PageHeading eyebrow="YOUR COLLECTION" title="Saved journeys" description="Keep a shortlist of routes worth comparing. Saved items stay in this browser."/><div className="saved-list-heading"><strong>{items.length} saved {items.length === 1 ? "journey" : "journeys"}</strong><StatusPill>Stored on this device</StatusPill></div>{items.length ? items.map(route => <article className="card saved-card" key={route.id}><div className="saved-route-copy"><b>{route.label}</b><p className="muted">{formatDuration(route.durationMinutes)} · {route.risk.toLowerCase()} risk · {route.dataQuality.toLowerCase()} data</p><StatusPill tone={route.selfTransfer ? "warning" : "success"}>{route.selfTransfer ? "Separate tickets" : "Single itinerary"}</StatusPill></div><strong className="saved-price">{formatMoney(route.totalCost,route.currency)}</strong><button className="btn secondary" onClick={() => remove(route.id)}>Remove</button></article>) : <SavedEmptyState/>}</Shell>;
}
