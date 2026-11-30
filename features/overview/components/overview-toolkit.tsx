import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionCard } from "@/features/shared/components/section-card";
import { overviewTools } from "@/features/overview/data/overview-content";

export function OverviewToolkit() {
  return (
    <SectionCard title="Your travel toolkit" description="Everything you need to go from a rough idea to a confident shortlist.">
      <div className="toolkit-grid">
        {overviewTools.map((tool) => (
          <Link href={tool.href} key={tool.href}>
            <span>{tool.number}</span>
            <div><strong>{tool.title}</strong><small>{tool.description}</small></div>
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </SectionCard>
  );
}
