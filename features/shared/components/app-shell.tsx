"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigationIcons } from "@/features/shared/components/navigation-icons";
import {
  ArrowLeftRight,
  Bell,
  Bookmark,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  ListChecks,
  Menu,
  PlaneLanding,
  PlaneTakeoff,
  Route,
  Search,
  Settings,
  WalletCards,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { navigation } from "@/features/shared/navigation";
import { AppFooter } from "@/features/shared/components/app-footer";



type NavigationGroup = "workspace" | "manage";

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [path]);

  useEffect(() => {
    document.body.classList.toggle("navigation-open", mobileOpen);
    return () => document.body.classList.remove("navigation-open");
  }, [mobileOpen]);

  const renderLinks = (group: NavigationGroup) =>
    navigation
      .filter((item) => item.group === group)
      .map((item) => {
        const Icon = navigationIcons[item.icon] ?? PlaneTakeoff;
        const active =
          path === item.href ||
          (item.href !== "/" && path.startsWith(item.href + "/"));

        return (
          <Link
            className={"nav" + (active ? " active" : "")}
            href={item.href}
            key={item.href}
            aria-current={active ? "page" : undefined}
            title={collapsed ? item.label : undefined}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      });

  return (
    <div className={"app-shell" + (collapsed ? " sidebar-collapsed" : "")}>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      {mobileOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={"sidebar" + (mobileOpen ? " mobile-open" : "")} aria-label="Application sidebar">
        <div className="sidebar-topline">
          <Link href="/" className="brand" aria-label="RouteFinder overview">
            <span className="brand-mark">
              <PlaneTakeoff size={19} />
            </span>
            <span className="brand-copy">
              routefinder
              <small>TRAVEL INTELLIGENCE</small>
            </span>
          </Link>
          <button
            type="button"
            className="sidebar-collapse-button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-pressed={collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">WORKSPACE</div>
          <nav className="nav-list" aria-label="Main navigation">
            {renderLinks("workspace")}
          </nav>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label manage-label">YOUR LIBRARY</div>
          <nav className="nav-list" aria-label="Personal navigation">
            {renderLinks("manage")}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-dot" />
            <span className="sidebar-tip-title">Smarter routes. Better journeys.</span>
            <p>Compare the complete trip, not just the ticket price.</p>
          </div>
          <span className="sidebar-version">ROUTEFINDER · PREVIEW</span>
        </div>
      </aside>

      <main className="main" id="main-content" tabIndex={-1}>
        <div className="mobile-topbar">
          <button
            type="button"
            className="mobile-menu-button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
          >
            <Menu size={19} />
          </button>
          <Link href="/" className="mobile-brand">
            <PlaneTakeoff size={18} /> RouteFinder
          </Link>
          <span className="mobile-topbar-spacer" />
        </div>
        <div className="main-inner">
          {children}
          <AppFooter />
        </div>
      </main>
    </div>
  );
}import { ChevronLeft, ChevronRight, Menu, PlaneTakeoff, X } from "lucide-react";\nimport { navigationIcons } from "@/features/shared/components/navigation-icons";
import { useEffect, useState } from "react";
import { navigation } from "@/features/shared/navigation";
import { AppFooter } from "@/features/shared/components/app-footer";

const icons = {
  "layout-dashboard": LayoutDashboard,
  search: Search,
  "book-open": BookOpen,
  "calendar-days": CalendarDays,
  route: Route,
  "arrow-left-right": ArrowLeftRight,
  "list-checks": ListChecks,
  "plane-landing": PlaneLanding,
  "wallet-cards": WalletCards,
  bookmark: Bookmark,
  bell: Bell,
  settings: Settings,
};

type NavigationGroup = "workspace" | "manage";

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [path]);

  useEffect(() => {
    document.body.classList.toggle("navigation-open", mobileOpen);
    return () => document.body.classList.remove("navigation-open");
  }, [mobileOpen]);

  const renderLinks = (group: NavigationGroup) =>
    navigation
      .filter((item) => item.group === group)
      .map((item) => {
        const Icon = icons[item.icon as keyof typeof icons];
        const active =
          path === item.href ||
          (item.href !== "/" && path.startsWith(item.href + "/"));

        return (
          <Link
            className={"nav" + (active ? " active" : "")}
            href={item.href}
            key={item.href}
            aria-current={active ? "page" : undefined}
            title={collapsed ? item.label : undefined}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      });

  return (
    <div className={"app-shell" + (collapsed ? " sidebar-collapsed" : "")}>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      {mobileOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={"sidebar" + (mobileOpen ? " mobile-open" : "")} aria-label="Application sidebar">
        <div className="sidebar-topline">
          <Link href="/" className="brand" aria-label="RouteFinder overview">
            <span className="brand-mark">
              <PlaneTakeoff size={19} />
            </span>
            <span className="brand-copy">
              routefinder
              <small>TRAVEL INTELLIGENCE</small>
            </span>
          </Link>
          <button
            type="button"
            className="sidebar-collapse-button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-pressed={collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">WORKSPACE</div>
          <nav className="nav-list" aria-label="Main navigation">
            {renderLinks("workspace")}
          </nav>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label manage-label">YOUR LIBRARY</div>
          <nav className="nav-list" aria-label="Personal navigation">
            {renderLinks("manage")}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-dot" />
            <span className="sidebar-tip-title">Smarter routes. Better journeys.</span>
            <p>Compare the complete trip, not just the ticket price.</p>
          </div>
          <span className="sidebar-version">ROUTEFINDER · PREVIEW</span>
        </div>
      </aside>

      <main className="main" id="main-content" tabIndex={-1}>
        <div className="mobile-topbar">
          <button
            type="button"
            className="mobile-menu-button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
          >
            <Menu size={19} />
          </button>
          <Link href="/" className="mobile-brand">
            <PlaneTakeoff size={18} /> RouteFinder
          </Link>
          <span className="mobile-topbar-spacer" />
        </div>
        <div className="main-inner">
          {children}
          <AppFooter />
        </div>
      </main>
    </div>
  );
}
