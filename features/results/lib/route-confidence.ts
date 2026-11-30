import type { RouteOption } from "@/lib/types";

export type RouteConfidence = {
  score: number;
  label: "Strong" | "Review recommended" | "Needs attention";
  reasons: string[];
};

/**
 * An explainable heuristic based only on fields available in a RouteOption.
 * It is deliberately not described as a success probability or guarantee.
 */
export function assessRouteConfidence(route: RouteOption): RouteConfidence {
  let score = 100;
  const reasons: string[] = [];
  const deduct = (points: number, reason: string) => {
    score -= points;
    reasons.push(reason);
  };

  if (route.risk === "MEDIUM") deduct(12, "The provider marks at least one connection as medium risk.");
  if (route.risk === "HIGH") deduct(28, "The provider marks the journey as high risk.");
  if (route.selfTransfer) deduct(12, "Separate tickets can leave you unprotected if an earlier flight is delayed.");
  if (route.dataQuality === "ESTIMATE") deduct(10, "Some fare or itinerary details are estimates.");
  if (route.dataQuality === "DEMO") deduct(25, "This is illustrative demo data, not a live offer.");

  const unknownBaggage = route.segments.filter(segment => segment.baggageIncluded === null).length;
  if (unknownBaggage > 0) deduct(Math.min(16, unknownBaggage * 4), `Baggage inclusion is unconfirmed on ${unknownBaggage} flight segment(s).`);

  let continuityIssues = 0;
  let timingIssues = 0;
  for (let index = 1; index < route.segments.length; index += 1) {
    const previous = route.segments[index - 1];
    const next = route.segments[index];
    if (previous.to !== next.from) continuityIssues += 1;
    const arrival = Date.parse(previous.arrival);
    const departure = Date.parse(next.departure);
    if (!Number.isFinite(arrival) || !Number.isFinite(departure) || departure < arrival) timingIssues += 1;
  }
  if (continuityIssues > 0) deduct(Math.min(30, continuityIssues * 15), `${continuityIssues} segment transition(s) do not connect at the same airport.`);
  if (timingIssues > 0) deduct(Math.min(30, timingIssues * 20), `${timingIssues} connection time(s) are invalid or depart before the previous arrival.`);

  score = Math.max(0, Math.min(100, Math.round(score)));
  return {
    score,
    label: score >= 80 ? "Strong" : score >= 60 ? "Review recommended" : "Needs attention",
    reasons
  };
}
