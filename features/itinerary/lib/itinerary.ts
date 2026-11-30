import type { ItineraryActivity, ItineraryDay, ItineraryInterest, TripItinerary } from "../types";
export const ITINERARY_STORAGE_KEY = "routefinder.itineraries.v1";
const DAY_MS = 86400000, MAX_DAYS = 31;
const LABELS: Record<ItineraryInterest,string> = { culture:"Culture",food:"Food",nature:"Nature",history:"History",family:"Family",adventure:"Adventure",relaxation:"Relaxation" };
const id = () => globalThis.crypto?.randomUUID?.() ?? "item-"+Math.random().toString(36).slice(2);
function parseDate(value:string):number { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN; const n=Date.parse(value+"T00:00:00.000Z"); return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value?n:NaN; }
export function inclusiveTripDays(startDate:string,endDate:string):number { const a=parseDate(startDate),b=parseDate(endDate); return !Number.isFinite(a)||!Number.isFinite(b)||b<a?0:Math.floor((b-a)/DAY_MS)+1; }
export function createItinerary(input:{destination:string;startDate:string;endDate:string;travellers:number;interests:ItineraryInterest[]}):TripItinerary {
 const destination=input.destination.trim().slice(0,100),count=inclusiveTripDays(input.startDate,input.endDate);
 if(!destination) throw new Error("Enter a destination.");
 if(count<1||count>MAX_DAYS) throw new Error("Choose a valid trip of 1 to 31 days.");
 if(!Number.isInteger(input.travellers)||input.travellers<1||input.travellers>20) throw new Error("Travellers must be between 1 and 20.");
 const interests=[...new Set(input.interests)];
 const days=Array.from({length:count},(_,i)=>({id:id(),date:new Date(parseDate(input.startDate)+i*DAY_MS).toISOString().slice(0,10),title:"Day "+(i+1),notes:"",activities:[]}));
 return {id:id(),destination,startDate:input.startDate,endDate:input.endDate,travellers:input.travellers,interests,days,updatedAt:new Date().toISOString()};
}
const IDEAS:Record<ItineraryInterest,Omit<ItineraryActivity,"id">[]> = {
 culture:[{title:"Explore the old town",description:"Walk the historic centre and discover local architecture.",time:"09:30",category:"culture",durationHours:2},{title:"Visit a local gallery",description:"Choose a museum or gallery that matches your interests.",time:"14:00",category:"culture",durationHours:1.5}],
 food:[{title:"Local food market",description:"Sample regional produce and everyday street food.",time:"11:00",category:"food",durationHours:1.5},{title:"Regional dinner",description:"Try a restaurant serving local specialities.",time:"19:00",category:"food",durationHours:2}],
 nature:[{title:"City park or botanical garden",description:"Take a relaxed walk through a green space.",time:"09:00",category:"nature",durationHours:2}],
 history:[{title:"Historic landmark visit",description:"Explore a major landmark; check opening hours first.",time:"10:00",category:"history",durationHours:2}],
 family:[{title:"Family-friendly discovery",description:"Choose an accessible attraction suitable for your group.",time:"10:00",category:"family",durationHours:2}],
 adventure:[{title:"Outdoor adventure",description:"Find a reputable local operator and check safety requirements.",time:"09:00",category:"adventure",durationHours:3}],
 relaxation:[{title:"Slow morning",description:"Leave room for a café stop and an unhurried start.",time:"09:30",category:"relaxation",durationHours:1.5}]
};
export function suggestActivities(interests:ItineraryInterest[],dayIndex:number):ItineraryActivity[] { const selected=interests.length?interests:["culture","food"] as ItineraryInterest[],pool=selected.flatMap(x=>IDEAS[x]),offset=dayIndex%pool.length; return pool.slice(offset).concat(pool.slice(0,offset)).slice(0,3).map(x=>({...x,id:id()})); }
export function addSuggestedActivities(trip:TripItinerary):TripItinerary { return {...trip,days:trip.days.map((day,i)=>({...day,activities:day.activities.length?day.activities:suggestActivities(trip.interests,i)})),updatedAt:new Date().toISOString()}; }
export function updateDay(trip:TripItinerary,dayId:string,update:Partial<Pick<ItineraryDay,"title"|"notes"|"activities">>):TripItinerary { return {...trip,days:trip.days.map(day=>day.id===dayId?{...day,...update}:day),updatedAt:new Date().toISOString()}; }
export function normaliseItineraries(value:unknown):TripItinerary[] { if(!Array.isArray(value))return[]; return value.filter((v):v is TripItinerary=>{if(!v||typeof v!=="object")return false;const t=v as Partial<TripItinerary>;return typeof t.id==="string"&&typeof t.destination==="string"&&typeof t.startDate==="string"&&typeof t.endDate==="string"&&Array.isArray(t.days)&&t.days.length<=MAX_DAYS&&t.days.every(d=>d&&typeof d.id==="string"&&typeof d.date==="string"&&Array.isArray(d.activities));}).slice(0,50); }
export function formatInterest(value:ItineraryInterest):string{return LABELS[value];}
