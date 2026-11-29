import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { InlineAlert } from "@/features/shared/components/inline-alert";
import { BudgetPlanner } from "@/features/budget/components/budget-planner";

export default function BudgetPage() {
  return <Shell>
    <PageHeading eyebrow="TRIP COST INTELLIGENCE" title="Plan your trip budget" description="Bring flight costs and the rest of your journey into one transparent estimate, with shared and per-person expenses." />
    <InlineAlert tone="info">Create a realistic trip estimate before you book. All expense amounts must use the selected currency; RouteFinder does not silently convert currencies.</InlineAlert>
    <BudgetPlanner />
  </Shell>;
}
