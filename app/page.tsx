import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { StatusPill } from "@/features/shared/components/status-pill";
import {
  OverviewCapabilities,
  OverviewHero,
  OverviewSafetyNote,
  OverviewToolkit,
} from "@/features/overview";

export default function Home() {
  return (
    <Shell>
      <PageHeading
        eyebrow="YOUR TRAVEL WORKSPACE"
        title="Find a smarter way there."
        description="A clearer way to explore flight options, compare complete journeys and make confident travel decisions."
        action={<StatusPill tone="success">Workspace ready</StatusPill>}
      />
      <OverviewHero />
      <OverviewCapabilities />
      <OverviewToolkit />
      <OverviewSafetyNote />
    </Shell>
  );
}
