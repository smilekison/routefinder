import {
  Compass,
  ShieldCheck,
  Sparkles,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type OverviewCapability = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export type OverviewTool = {
  number: string;
  title: string;
  description: string;
  href: string;
};

export const overviewCapabilities: OverviewCapability[] = [
  {
    icon: Compass,
    title: "Multi-airport discovery",
    description:
      "Search nearby departure airports together to uncover combinations you might miss.",
  },
  {
    icon: ShieldCheck,
    title: "Connection-risk intelligence",
    description:
      "Separate-ticket journeys are labelled with transfer windows and practical warnings.",
  },
  {
    icon: Sparkles,
    title: "True journey comparison",
    description:
      "Compare price, travel time, baggage information and booking handoff in one view.",
  },
  {
    icon: Wallet,
    title: "Whole-trip budget planning",
    description:
      "Estimate flights, accommodation, food and group expenses before committing.",
  },
];

export const overviewTools: OverviewTool[] = [
  { number: "01", title: "Search flights", description: "Build flexible airport and fare searches", href: "/search" },
  { number: "02", title: "Plan your itinerary", description: "Build editable day-by-day travel plans", href: "/itinerary" },
  { number: "03", title: "Airport & airline directory", description: "Look up airport identities and carrier codes", href: "/directory" },
  { number: "04", title: "Compare routes", description: "Review prices, time and connection risk", href: "/results" },
  { number: "05", title: "Save your shortlist", description: "Keep the journeys worth revisiting", href: "/saved" },
  { number: "06", title: "Set fare targets", description: "Track the prices you want to pay", href: "/alerts" },
  { number: "07", title: "Plan your trip budget", description: "Estimate total and per-person costs", href: "/budget" },
  { number: "08", title: "Assess connections", description: "Review transfer time and airport changes", href: "/connections" },
  { number: "09", title: "Prepare your journey", description: "Track documents, bookings and airport tasks", href: "/checklist" },
];
