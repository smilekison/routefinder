import type { RouteOption } from "@/lib/types";

export type PricePresentation = {
  label: string;
  detail: string;
  tone: "live" | "estimate" | "demo";
};

export function getPricePresentation(route: Pick<RouteOption, "dataQuality" | "selfTransfer" | "baggageCost" | "transferCost" | "overnightCost" | "warnings">): PricePresentation {
  if (route.dataQuality === "DEMO") {
    return {
      label: "Illustrative demo total",
      detail: "Sample scenario only · not a live fare or bookable offer",
      tone: "demo"
    };
  }
  if (route.dataQuality === "ESTIMATE") {
    return {
      label: "Estimated journey total",
      detail: "Provider price is unverified · confirm the final amount with the seller",
      tone: "estimate"
    };
  }
  const baggageUnconfirmed = route.warnings.some(warning => /baggage/i.test(warning));
  if (baggageUnconfirmed) {
    return {
      label: "Flight fare · baggage unconfirmed",
      detail: "Baggage fees may be additional and are not included in this displayed total",
      tone: "estimate"
    };
  }
  const hasAddOns = route.baggageCost > 0 || route.transferCost > 0 || route.overnightCost > 0 || route.selfTransfer;
  return {
    label: hasAddOns ? "Provider fare + estimated costs" : "Provider fare",
    detail: hasAddOns
      ? "Provider fare with estimated or separately priced journey costs"
      : "Provider-returned fare · verify price and availability before booking",
    tone: "live"
  };
}
