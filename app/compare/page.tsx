"use client";
import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { CompareEmptyState } from "@/features/compare/components/compare-empty-state";
import { ComparisonCard } from "@/features/compare/components/comparison-card";
import { useRouteComparison } from "@/features/compare/hooks/use-route-comparison";
import { InlineAlert } from "@/features/shared/components/inline-alert";
export default function ComparePage() {
 const routes = useRouteComparison(4);
 return <Shell>
  <PageHeading eyebrow="DECISION WORKSPACE" title="Compare journeys" description="Evaluate up to four saved itineraries side by side, including cost, duration and connection risk."/>
  <InlineAlert tone="info">Comparison uses the saved routes in this browser. It does not refresh fare availability.</InlineAlert>
  {routes.length ? <div className="compare-grid">{routes.map(route => <ComparisonCard key={route.id} route={route}/>)}</div> : <CompareEmptyState/>}
 </Shell>;
}
