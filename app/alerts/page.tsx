import Link from "next/link";
import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { InlineAlert } from "@/features/shared/components/inline-alert";
import { AlertsWorkspace } from "@/features/alerts/components/alerts-workspace";

export default function AlertsPage() {
  return (
    <Shell>
      <PageHeading
        eyebrow="PRICE TARGETS"
        title="Fare alerts"
        description="Save the prices you would like to pay and review your target routes in one place."
        action={<Link className="btn secondary" href="/search">Find a flight <span aria-hidden="true">→</span></Link>}
      />
      <InlineAlert tone="warning">
        Fare targets are stored on this device. Automatic background fare monitoring,
        push notifications and email delivery are not enabled.
      </InlineAlert>
      <AlertsWorkspace />
    </Shell>
  );
}
