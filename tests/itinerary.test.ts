import {afterEach,describe,expect,it} from "vitest";
import {addSuggestedActivities,createItinerary,inclusiveTripDays,normaliseItineraries,updateDay} from "@/features/itinerary/lib/itinerary";
import {affiliateProviderStatus,getAffiliateLinks} from "@/features/itinerary/lib/affiliates";
afterEach(()=>{delete process.env.TRAVELPAYOUTS_ITINERARY_URL;delete process.env.VIATOR_ITINERARY_URL;delete process.env.GETYOURGUIDE_ITINERARY_URL;});
describe("itinerary domain",()=>{
 it("counts inclusive days and rejects invalid date ranges",()=>{expect(inclusiveTripDays("2027-02-01","2027-02-03")).toBe(3);expect(inclusiveTripDays("2027-02-03","2027-02-01")).toBe(0);expect(inclusiveTripDays("2027-02-31","2027-03-02")).toBe(0);});
 it("creates a bounded trip with a day for each date",()=>{const trip=createItinerary({destination:" Lisbon, Portugal ",startDate:"2027-02-01",endDate:"2027-02-03",travellers:2,interests:["food","culture","food"]});expect(trip.destination).toBe("Lisbon, Portugal");expect(trip.days.map(d=>d.date)).toEqual(["2027-02-01","2027-02-02","2027-02-03"]);expect(trip.interests).toEqual(["food","culture"]);});
 it("rejects trips over 31 days and invalid traveller counts",()=>{expect(()=>createItinerary({destination:"Tokyo",startDate:"2027-01-01",endDate:"2027-02-10",travellers:1,interests:[]})).toThrow(/1 to 31 days/);expect(()=>createItinerary({destination:"Tokyo",startDate:"2027-01-01",endDate:"2027-01-01",travellers:0,interests:[]})).toThrow(/Travellers/);});
 it("suggests activities without replacing existing day plans",()=>{const trip=createItinerary({destination:"Rome",startDate:"2027-05-01",endDate:"2027-05-02",travellers:1,interests:["history","food"]}),planned=addSuggestedActivities(trip);expect(planned.days.every(d=>d.activities.length>0)).toBe(true);expect(addSuggestedActivities(planned).days[0].activities).toEqual(planned.days[0].activities);});
 it("updates only the selected day",()=>{const trip=createItinerary({destination:"Oslo",startDate:"2027-06-01",endDate:"2027-06-02",travellers:1,interests:[]}),updated=updateDay(trip,trip.days[1].id,{title:"Fjord day"});expect(updated.days[0].title).toBe("Day 1");expect(updated.days[1].title).toBe("Fjord day");});
 it("ignores malformed persisted data",()=>{expect(normaliseItineraries([{id:1},null,{id:"ok",destination:"Paris",startDate:"2027-01-01",endDate:"2027-01-02",days:[]}])).toHaveLength(1);});
});
describe("AI itinerary response validation",()=>{
it("validates structured AI itinerary output and rejects missing days",()=>{const {parseAiItinerary}=require("@/features/itinerary/lib/ai-itinerary") as typeof import("@/features/itinerary/lib/ai-itinerary");const raw=JSON.stringify({days:[{dayIndex:0,title:"Historic centre",notes:"Walkable day",activities:[{title:"Museum",description:"Explore local history",time:"10:00",category:"history",durationHours:2}]}]});expect(parseAiItinerary(raw,1)[0].title).toBe("Historic centre");expect(()=>parseAiItinerary(raw,2)).toThrow(/format/);});
});
describe("affiliate links",()=>{
 it("hides providers until approved URLs are configured",()=>{expect(getAffiliateLinks("Paris")).toEqual([]);expect(affiliateProviderStatus().every(p=>!p.configured)).toBe(true);});
 it("inserts encoded destinations and rejects insecure or unapproved hosts",()=>{process.env.VIATOR_ITINERARY_URL="https://www.viator.com/searchResults/all?text={destination}&pid=partner";process.env.GETYOURGUIDE_ITINERARY_URL="http://www.getyourguide.com/search?q={destination}";process.env.TRAVELPAYOUTS_ITINERARY_URL="https://evil.example/search?q={destination}";const links=getAffiliateLinks("New York");expect(links).toHaveLength(1);expect(links[0].href).toContain("text=New%20York");expect(links[0].href).toContain("pid=partner");});
});
