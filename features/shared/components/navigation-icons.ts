import { ArrowLeftRight, Bell, Bookmark, BookOpen, CalendarDays, Compass, LayoutDashboard, ListChecks, PlaneLanding, Route, Search, Settings, WalletCards } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const navigationIcons: Record<string, LucideIcon> = {
 "layout-dashboard": LayoutDashboard, search: Search, "book-open": BookOpen,
 "calendar-days": CalendarDays, route: Route, "arrow-left-right": ArrowLeftRight,
 "list-checks": ListChecks, "plane-landing": PlaneLanding, "wallet-cards": WalletCards,
 bookmark: Bookmark, bell: Bell, settings: Settings, compass: Compass,
};
