import Link from "next/link";
import { ShieldCheck, CircleHelp, PlaneTakeoff, WalletCards, FileCheck2, ExternalLink } from "lucide-react";
import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { SectionCard } from "@/features/shared/components/section-card";
import { InlineAlert } from "@/features/shared/components/inline-alert";

export const metadata = { title: "Travel help and guidance", description: "Understand RouteFinder fares, route comparisons, connection risks and trip planning tools." };

const topics = [
 { title: "Provider fares and estimates", icon: FileCheck2, body: "A provider fare is an offer returned by a connected data provider. Estimated baggage, transfer or overnight costs are planning estimates and may not be included in the seller's checkout total. Demo itineraries and prices are illustrative and cannot be booked." },
 { title: "Separate-ticket connections", icon: ShieldCheck, body: "Independent tickets are not protected airline connections. You may need to collect and re-check baggage, pass immigration, change terminals or airports, obtain a transit visa, or pay for an overnight stay. A missed onward flight may require a new ticket." },
 { title: "Compare the whole journey", icon: PlaneTakeoff, body: "Review total price, journey duration, connection time, baggage and seller conditions together. A lower headline fare is not automatically the best value. Verify the final fare, dates, baggage and availability directly with the airline or booking seller before paying." },
 { title: "Plan the rest of your trip", icon: WalletCards, body: "Use the itinerary planner for editable day-by-day plans, the budget workspace for user-entered estimates, and the checklist to remember preparation tasks. Browser-saved plans remain on the device and are not cloud-synchronised." },
];
export default function HelpPage() {
 return <Shell>
  <PageHeading eyebrow="TRAVEL WITH CONTEXT" title="Understand your options before you book." description="Practical guidance for reading RouteFinder results and planning safer journeys." />
  <InlineAlert tone="warning">RouteFinder is a discovery and planning tool, not the airline or booking seller. Always confirm current travel, entry, fare and ticket conditions with the responsible provider.</InlineAlert>
  <div className="help-grid">
   {topics.map(({title,icon:Icon,body})=><SectionCard key={title} title={title}><div className="help-topic"><span className="capability-icon"><Icon size={19}/></span><p>{body}</p></div></SectionCard>)}
  </div>
  <SectionCard title="Continue planning" description="Open the dedicated workspace for the next part of your journey.">
   <div className="help-links"><Link href="/search">Search flights <ExternalLink size={14}/></Link><Link href="/itinerary">Build an itinerary <ExternalLink size={14}/></Link><Link href="/budget">Plan a budget <ExternalLink size={14}/></Link><Link href="/checklist">Travel checklist <ExternalLink size={14}/></Link><Link href="/connections">Assess a connection <ExternalLink size={14}/></Link></div>
  </SectionCard>
 </Shell>;
}
