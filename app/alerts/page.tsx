import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { InlineAlert } from "@/features/shared/components/inline-alert";
import { AlertsWorkspace } from "@/features/alerts/components/alerts-workspace";

export default function AlertsPage() {
  return <Shell>
    <PageHeading eyebrow="PRICE TARGETS" title="Fare alerts" description="Save the prices you would like to pay. Your rules are organised here for reference." />
    <InlineAlert tone="warning">These are local target-price rules only. Background fare monitoring, push notifications and email delivery are not enabled.</InlineAlert>
    <AlertsWorkspace />
  </Shell>;
}
