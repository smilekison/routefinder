"use client";
import type { CheapestDatesRequest } from "../types";
import { SectionCard } from "@/features/shared/components/section-card";
import { FieldLabel } from "@/features/shared/components/field-label";
import { toLocalDateInput, addDays } from "@/features/shared/utils/dates";
export function CalendarSearchForm({ busy, onSearch }: { busy: boolean; onSearch: (request: CheapestDatesRequest) => void }) {
 const today = toLocalDateInput();
 return <SectionCard title="Explore a date window" description="Compare up to 31 departure dates. Add a return stay if you are planning a return trip.">
  <form className="form-grid" onSubmit={event => { event.preventDefault(); const data = new FormData(event.currentTarget); onSearch({ origin: String(data.get("origin")).trim().toUpperCase(), destination: String(data.get("destination")).trim().toUpperCase(), start: String(data.get("start")), end: String(data.get("end")), adults: Number(data.get("adults")), checkedBags: Number(data.get("bags")), stayDays: data.get("stay") ? Number(data.get("stay")) : undefined }); }}>
   <div className="field"><FieldLabel htmlFor="calendar-origin">ORIGIN · IATA</FieldLabel><input id="calendar-origin" name="origin" defaultValue="KTM" maxLength={3} required/></div>
   <div className="field"><FieldLabel htmlFor="calendar-destination">DESTINATION · IATA</FieldLabel><input id="calendar-destination" name="destination" defaultValue="PLQ" maxLength={3} required/></div>
   <div className="field"><FieldLabel htmlFor="calendar-start">START DATE</FieldLabel><input id="calendar-start" name="start" type="date" min={today} defaultValue={today} required/></div>
   <div className="field"><FieldLabel htmlFor="calendar-end">END DATE · MAX 31 DAYS</FieldLabel><input id="calendar-end" name="end" type="date" min={today} defaultValue={addDays(today,13)} required/></div>
   <div className="field"><FieldLabel htmlFor="calendar-adults">ADULTS</FieldLabel><select id="calendar-adults" name="adults" defaultValue="1">{Array.from({length:9},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></div>
   <div className="field"><FieldLabel htmlFor="calendar-bags">CHECKED BAGS / PERSON</FieldLabel><select id="calendar-bags" name="bags" defaultValue="0">{[0,1,2,3].map(n=><option key={n}>{n}</option>)}</select></div>
   <div className="field"><FieldLabel htmlFor="calendar-stay">RETURN STAY · OPTIONAL DAYS</FieldLabel><input id="calendar-stay" name="stay" type="number" min="1" max="365" placeholder="One way"/></div>
   <div className="field calendar-submit"><button className="btn" type="submit" disabled={busy}>{busy ? "Checking dates…" : "Find cheapest dates →"}</button></div>
  </form>
 </SectionCard>;
}
