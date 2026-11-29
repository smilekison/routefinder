"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, Bell, Bookmark, BookOpen, CalendarDays, LayoutDashboard, ListChecks, PlaneLanding, PlaneTakeoff, Route, Search, Settings, WalletCards } from "lucide-react";
import { navigation } from "@/features/shared/navigation";
import { AppFooter } from "@/features/shared/components/app-footer";
const icons = { "layout-dashboard": LayoutDashboard, search: Search, "book-open": BookOpen, "calendar-days": CalendarDays, route: Route, "arrow-left-right": ArrowLeftRight, "list-checks": ListChecks, "plane-landing": PlaneLanding, "wallet-cards": WalletCards, bookmark: Bookmark, bell: Bell, settings: Settings };
export function Shell({ children }: { children: React.ReactNode }) {
 const path = usePathname();
 const renderLinks = (group: "workspace"|"manage") => navigation.filter(item => item.group === group).map(item => {
  const Icon = icons[item.icon as keyof typeof icons];
  const active = path === item.href || (item.href !== "/" && path.startsWith(item.href + "/"));
  return <Link className={"nav" + (active ? " active" : "")} href={item.href} key={item.href} aria-current={active ? "page" : undefined}><Icon size={17}/><span>{item.label}</span></Link>;
 });
 return <div className="app-shell">
  <a className="skip-link" href="#main-content">Skip to main content</a>
  <aside className="sidebar">
   <Link href="/" className="brand"><span className="brand-mark"><PlaneTakeoff size={19}/></span><span>routefinder<small>TRAVEL INTELLIGENCE</small></span></Link>
   <div className="sidebar-label">WORKSPACE</div>
   <nav className="nav-list" aria-label="Main navigation">{renderLinks("workspace")}</nav>
   <div className="sidebar-label manage-label">YOUR LIBRARY</div>
   <nav className="nav-list" aria-label="Personal navigation">{renderLinks("manage")}</nav>
   <div className="sidebar-bottom"><div className="sidebar-tip"><span className="tip-dot"/>Smarter routes. Better journeys.<p>Compare the complete trip, not just the ticket price.</p></div><span className="sidebar-version">ROUTEFINDER · PREVIEW</span></div>
  </aside>
  <main className="main" id="main-content" tabIndex={-1}><div className="mobile-brand"><PlaneTakeoff size={18}/> RouteFinder</div><div className="main-inner">{children}<AppFooter/></div></main>
 </div>;
}
