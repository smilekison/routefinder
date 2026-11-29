import {searchSchema} from "./validation/search";
import type {SearchRequest,RouteOption} from "./types";
import {searchAmadeus} from "./providers/amadeus";
import {searchIgnav,searchIgnavLeg} from "./providers/ignav";
import {demoRoutes} from "./providers/demo";
import {rankRoutes} from "./engine/optimizer";
import {composeSelfTransfers} from "./engine/route-composer";
const HUBS=(process.env.ROUTEFINDER_HUBS||"IST,DOH,DXB,FRA,WAW").split(",").map(x=>x.trim().toUpperCase()).filter(x=>/^[A-Z]{3}$/.test(x)).slice(0,6);
function dateOffset(date:string,days:number){const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
export async function runSearch(input:unknown){
 const req=searchSchema.parse(input) as SearchRequest;
 if(process.env.IGNAV_API_KEY){
  const direct=await searchIgnav(req);let combinations:RouteOption[]=[];
  if(req.allowSelfTransfer&&req.tripType!=="round_trip"){
   const perOrigin=await Promise.all(req.origins.map(async origin=>{
    const pairs=await Promise.all(HUBS.filter(h=>h!==origin&&h!==req.destination).map(async hub=>{
     try{
      const first=await searchIgnavLeg(origin,hub,req.departureDate,req);
      const dates=new Set<string>();
      for(const option of first){const arrival=option.segments.at(-1)?.arrival;if(arrival){const day=arrival.slice(0,10);dates.add(day);dates.add(dateOffset(day,1));}}
      const secondSets=await Promise.all([...dates].slice(0,2).map(date=>searchIgnavLeg(hub,req.destination,date,req)));
      return composeSelfTransfers(first,secondSets.flat(),12);
     }catch{return[];}
    }));
    return pairs.flat();
   }));
   combinations=perOrigin.flat();
  }
  const unique=new Map<string,RouteOption>();for(const route of [...direct,...combinations])unique.set(route.id,route);
  return{provider:"ignav",routes:rankRoutes([...unique.values()]).slice(0,100),notice:"Live provider results. Prices may be cached or change; verify fare, baggage, seller and transit requirements before booking.",meta:{directResults:direct.length,selfTransferResults:combinations.length,hubsSearched:req.allowSelfTransfer&&req.tripType!=="round_trip"?HUBS:[]}};
 }
 if(process.env.AMADEUS_CLIENT_ID&&process.env.AMADEUS_CLIENT_SECRET){const routes=await searchAmadeus(req);return{provider:"amadeus",routes:rankRoutes(routes),notice:"Offers from configured Amadeus endpoint. Verify baggage and fare rules."};}
 if(process.env.ENABLE_DEMO_RESULTS==="true")return{provider:"demo",routes:rankRoutes(demoRoutes(req)),notice:"Illustrative demo routes only — not current fares, availability or bookable itineraries."};
 throw new Error("No flight provider configured. Add IGNAV_API_KEY or enable demo mode.");
}