import { InlineAlert } from "@/features/shared/components/inline-alert";
export function ProviderDisclaimer({ demo = false }: { demo?: boolean }) {
 return <InlineAlert tone="warning">{demo ? "Demo itineraries are illustrative only. They are not live fares or bookable offers." : "Displayed fares can change before checkout. Confirm baggage, fare rules, transit permission and seller conditions before payment."}</InlineAlert>;
}
