import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { ItineraryWorkspace } from "@/features/itinerary";
import { affiliateProviderStatus } from "@/features/itinerary/lib/affiliates";
export const metadata={title:"Trip itinerary planner",description:"Create editable day-by-day travel itineraries and discover partner booking options."};
export default function ItineraryPage(){return <Shell><PageHeading eyebrow="TRIP DESIGN STUDIO" title="Plan every day of your journey." description="Turn a multi-city trip or a single destination into an editable day-by-day plan. Start from smart suggestions, then make every detail your own."/><ItineraryWorkspace affiliateStatus={affiliateProviderStatus()}/></Shell>;}
