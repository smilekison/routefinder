"use client";
import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { InlineAlert } from "@/features/shared/components/inline-alert";
import { CalendarSearchForm } from "@/features/calendar/components/calendar-search-form";
import { FareDateList } from "@/features/calendar/components/fare-date-list";
import { useCheapestDates } from "@/features/calendar/hooks/use-cheapest-dates";
export default function CalendarPage() {
 const { dates, busy, error, search } = useCheapestDates();
 return <Shell>
  <PageHeading eyebrow="FLEXIBLE DATE INTELLIGENCE" title="Find cheaper travel dates" description="Explore a range of departure dates and spot opportunities before committing to a specific day."/>
  <InlineAlert tone="info">Calendar prices are provider-reported date-level estimates, not selected flight offers or guaranteed availability.</InlineAlert>
  <CalendarSearchForm busy={busy} onSearch={search}/>
  {error && <InlineAlert tone="error">{error}</InlineAlert>}
  {dates.length > 0 && <FareDateList dates={dates}/>}
 </Shell>;
}
