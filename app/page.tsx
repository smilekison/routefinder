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
        description="Discover better flight options, design a day-by-day itinerary and understand the full cost and risk of every journey."
        action={<StatusPill tone="success">Workspace ready</StatusPill>}
      />
      <OverviewHero />
      <OverviewCapabilities />
      <OverviewToolkit />
      <OverviewSafetyNote />
    </Shell>
  );
}
