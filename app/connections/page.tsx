import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { InlineAlert } from "@/features/shared/components/inline-alert";
import { ConnectionPlanner } from "@/features/connections/components/connection-planner";

export default function ConnectionsPage() {
  return <Shell>
    <PageHeading eyebrow="CONNECTION INTELLIGENCE" title="Plan your connection" description="Check the time between flights, identify airport changes and understand the trade-offs of an independent-ticket transfer." />
    <InlineAlert tone="warning">A longer connection does not automatically make separate tickets safe. Delays, immigration, baggage, terminal changes and airline rules still matter.</InlineAlert>
    <ConnectionPlanner />
  </Shell>;
}
