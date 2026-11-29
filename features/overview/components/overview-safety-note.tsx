import { ShieldCheck } from "lucide-react";

export function OverviewSafetyNote() {
  return (
    <aside className="home-note" aria-label="Booking safety reminder">
      <ShieldCheck size={17} aria-hidden="true" />
      <p>
        Fare data can change before checkout. Always verify baggage, seller terms,
        transit permissions and connection requirements before booking. Separate
        tickets are not protected connections.
      </p>
    </aside>
  );
}
