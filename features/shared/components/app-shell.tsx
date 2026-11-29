"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, Bell, Bookmark, CalendarDays, LayoutDashboard, PlaneTakeoff, Route, Search, Settings } from "lucide-react";
import { navigation } from "@/features/shared/navigation";
import { AppFooter } from "@/features/shared/components/app-footer";
const icons = { "layout-dashboard": LayoutDashboard, search: Search, "calendar-days": CalendarDays, route: Route, "arrow-left-right": ArrowLeftRight, bookmark: Bookmark, bell: Bell, settings: Settings };
export function Shell({ children }: { children: React.ReactNode }) {
 const path = usePathname();
 return <div className="app-shell">
  <aside className="sidebar">
   <Link href="/" className="brand"><span className="brand-mark"><PlaneTakeoff size={19}/></span><span>routefinder<small>TRAVEL INTELLIGENCE</small></span></Link>
   <div className="sidebar-label">WORKSPACE</div>
   <nav className="nav-list" aria-label="Main navigation">{navigation.filter(item => item.group === "workspace").map(item => { const Icon = icons[item.icon as keyof typeof icons]; return <Link className={"nav" + (path === item.href ? " active" : "")} href={item.href} key={item.href}><Icon size={17}/><span>{item.label}</span></Link>; })}</nav>
   <div className="sidebar-label manage-label">YOUR LIBRARY</div>
   <nav className="nav-list" aria-label="Personal navigation">{navigation.filter(item => item.group === "manage").map(item => { const Icon = icons[item.icon as keyof typeof icons]; return <Link className={"nav" + (path === item.href ? " active" : "")} href={item.href} key={item.href}><Icon size={17}/><span>{item.label}</span></Link>; })}</nav>
   <div className="sidebar-bottom"><div className="sidebar-tip"><span className="tip-dot"/>Smarter routes. Better journeys.<p>Compare the complete trip, not just the ticket price.</p></div><span className="sidebar-version">ROUTEFINDER · PREVIEW</span></div>
  </aside>
  <main className="main"><div className="mobile-brand"><PlaneTakeoff size={18}/> RouteFinder</div><div className="main-inner">{children}<AppFooter/></div></main>
 </div>;
}
