import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FeatureGrid } from "@/features/shared/components/feature-grid";
import { overviewCapabilities } from "@/features/overview/data/overview-content";

export function OverviewCapabilities() {
  return (
    <>
      <div className="home-section-head">
        <div><div className="eyebrow">BUILT FOR BETTER DECISIONS</div><h2>One workspace. The whole journey.</h2></div>
        <Link href="/search" className="text-link">Start exploring <ArrowRight size={14} aria-hidden="true" /></Link>
      </div>
      <FeatureGrid>
        {overviewCapabilities.map(({ icon: Icon, title, description }) => (
          <article className="capability-card" key={title}>
            <span className="capability-icon"><Icon size={19} aria-hidden="true" /></span>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </FeatureGrid>
    </>
  );
}
