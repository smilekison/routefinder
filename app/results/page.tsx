import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { ResultsWorkspace } from "@/features/results/components/results-workspace";

export default function ResultsPage() {
  return <Shell>
    <PageHeading eyebrow="ROUTE EXPLORER" title="Your route options" description="Compare total journey cost, travel time, data quality and separate-ticket connection risk." />
    <ResultsWorkspace />
  </Shell>;
}
