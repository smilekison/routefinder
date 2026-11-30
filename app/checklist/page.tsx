import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { InlineAlert } from "@/features/shared/components/inline-alert";
import { ChecklistWorkspace } from "@/features/checklist/components/checklist-workspace";

export default function ChecklistPage() {
  return <Shell>
    <PageHeading eyebrow="JOURNEY READINESS" title="Travel checklist" description="A practical, reusable checklist for preparing the details that can make or break a journey." />
    <InlineAlert tone="info">Use this workspace to track your preparation across documents, bookings, connections and airport day. Progress is stored locally in this browser.</InlineAlert>
    <ChecklistWorkspace />
  </Shell>;
}
