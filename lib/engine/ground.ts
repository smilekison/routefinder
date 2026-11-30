import type {GroundLeg} from "../types";
const known:Record<string,GroundLeg>={"VNO-PLQ":{mode:"BUS",from:"Vilnius",to:"Palanga",durationMinutes:300,price:14,currency:"EUR",source:"Indicative estimate — verify timetable and fare",bookingUrl:"https://www.autobusubilietai.lt/en/"},"RIX-PLQ":{mode:"BUS",from:"Riga",to:"Palanga",durationMinutes:360,price:35,currency:"EUR",source:"Indicative estimate — verify timetable and fare",bookingUrl:"https://luxexpress.eu/en/"}};
export function suggestGroundLeg(from:string,to="PLQ"){return known[from+"-"+to];}
