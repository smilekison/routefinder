"use client";
import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { InlineAlert } from "@/features/shared/components/inline-alert";
import { CalendarSearchForm } from "@/features/calendar/components/calendar-search-form";
import { FareDateList } from "@/features/calendar/components/fare-date-list";
import { useCheapestDates } from "@/features/calendar/hooks/use-cheapest-dates";
export default function CalendarPage() {
 const { dates, busy, error, returnNotice, search } = useCheapestDates();
 return <Shell>
  <PageHeading eyebrow="FLEXIBLE DATE INTELLIGENCE" title="Find cheaper travel dates" description="Compare one-way fares across departure dates, and add a return stay to see both prices side by side."/>
  <InlineAlert tone="info">One-way prices are shown for every departure date. Add a return stay to compare round-trip prices too. Fares are provider-reported estimates, not guaranteed availability.</InlineAlert>
  <CalendarSearchForm busy={busy} onSearch={search}/>
  {error && <InlineAlert tone="error">{error}</InlineAlert>}
  {returnNotice && <InlineAlert tone="warning">{returnNotice}</InlineAlert>}
  {dates.length > 0 && <FareDateList dates={dates}/>}
 </Shell>;
}
