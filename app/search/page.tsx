import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { SectionCard } from "@/features/shared/components/section-card";
import { SearchForm } from "@/features/search/components/search-form";
import { InlineAlert } from "@/features/shared/components/inline-alert";
export default function SearchPage() {
 return <Shell><PageHeading eyebrow="FLIGHT DISCOVERY" title="Plan a smarter journey" description="Search by airport, city or country. Build one-way, return or multi-city trips, then compare routes with up to two intermediate hubs."/><InlineAlert tone="info">If no live provider credentials are configured, RouteFinder automatically uses demo mode so you can explore the workflow. Demo itineraries are illustrative and are not live fares or bookable offers.</InlineAlert><SectionCard title="Your trip details" description="Add more than one departure airport to widen your search."><SearchForm/></SectionCard></Shell>;
}
