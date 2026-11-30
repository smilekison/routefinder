import type { NavigationItem } from "./types";

/**
 * Route metadata is the single source of truth for primary application
 * navigation. Keep labels concise and descriptions useful to assistive UI.
 */
export const navigation: NavigationItem[] = [
  { href: "/", label: "Overview", description: "Your travel workspace", icon: "layout-dashboard", group: "workspace" },
  { href: "/search", label: "Search flights", description: "Build a flight search", icon: "search", group: "workspace" },
  { href: "/directory", label: "Airport & airline directory", description: "Explore airports and carriers", icon: "book-open", group: "workspace" },
  { href: "/itinerary", label: "Trip itinerary", description: "Design day-by-day travel plans", icon: "calendar-days", group: "workspace" },
  { href: "/calendar", label: "Cheapest dates", description: "Explore flexible dates", icon: "calendar-days", group: "workspace" },
  { href: "/results", label: "Route results", description: "Compare available journeys", icon: "route", group: "workspace" },
  { href: "/compare", label: "Compare", description: "Compare saved itineraries", icon: "arrow-left-right", group: "workspace" },
  { href: "/checklist", label: "Travel checklist", description: "Prepare every part of your journey", icon: "list-checks", group: "workspace" },
  { href: "/connections", label: "Connection planner", description: "Assess independent-ticket transfers", icon: "plane-landing", group: "workspace" },
  { href: "/budget", label: "Trip budget", description: "Plan total and per-person costs", icon: "wallet-cards", group: "workspace" },
  { href: "/saved", label: "Saved routes", description: "Your shortlisted journeys", icon: "bookmark", group: "manage" },
  { href: "/alerts", label: "Fare alerts", description: "Manage target fares", icon: "bell", group: "manage" },
  { href: "/settings", label: "Settings", description: "Provider and preferences", icon: "settings", group: "manage" },
  { href: "/help", label: "Help & guidance", description: "Understand fares, transfers and data quality", icon: "book-open", group: "manage" },
];

export const navigationGroups = {
  workspace: navigation.filter((item) => item.group === "workspace"),
  manage: navigation.filter((item) => item.group === "manage"),
} as const;
