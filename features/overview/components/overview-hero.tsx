import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";
import { DemoSearchLauncher } from "@/features/search/components/demo-search-launcher";

export function OverviewHero() {
  return (
    <section className="hero-panel" aria-labelledby="overview-hero-title">
      <div className="hero-copy">
        <div className="hero-kicker"><Sparkles size={13} aria-hidden="true" /> ROUTE INTELLIGENCE</div>
        <h2 id="overview-hero-title">The best journey is more than the lowest fare.</h2>
        <p>Explore direct flights and creative connections, understand the trade-offs, then choose where to book.</p>
        <div className="hero-actions">
          <Link className="btn" href="/search">Build a flight search <ArrowRight size={16} aria-hidden="true" /></Link>
          <Link className="hero-link" href="/itinerary">Build an itinerary <ArrowUpRight size={15} aria-hidden="true" /></Link>
          <Link className="hero-link" href="/calendar">Explore flexible dates <ArrowUpRight size={15} aria-hidden="true" /></Link>
          <DemoSearchLauncher />
        </div>
        <div className="hero-assurances">
          <span><CheckCircle2 size={14} aria-hidden="true" /> Transparent comparisons</span>
          <span><CheckCircle2 size={14} aria-hidden="true" /> Separate-ticket warnings</span>
        </div>
      </div>
      <div className="hero-visual" aria-hidden="true">
        <div className="orbit orbit-one" />
        <div className="orbit orbit-two" />
        <div className="route-line"><span className="route-node node-a" /><span className="route-node node-b" /><span className="route-node node-c" /></div>
        <div className="plane-tile">✈</div>
        <div className="visual-label label-top">KTM <span>→</span> PLQ</div>
        <div className="visual-label label-bottom">SMARTER ROUTES, BETTER TRIPS</div>
      </div>
    </section>
  );
}
