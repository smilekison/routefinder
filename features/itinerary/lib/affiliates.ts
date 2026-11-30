import type { AffiliateLink, AffiliateProvider } from "../types";
const CONFIG:Record<AffiliateProvider,{env:string;label:string;description:string}> = {
 travelpayouts:{env:"TRAVELPAYOUTS_ITINERARY_URL",label:"Travelpayouts",description:"Search flights and stays through your Travelpayouts partner link."},
 viator:{env:"VIATOR_ITINERARY_URL",label:"Viator",description:"Explore tours and experiences through your Viator affiliate link."},
 getyourguide:{env:"GETYOURGUIDE_ITINERARY_URL",label:"GetYourGuide",description:"Find activities and local experiences through your partner link."}
};
const HOSTS:Record<AffiliateProvider,string[]>={travelpayouts:["travelpayouts.com","aviasales.com","jetradar.com","hotellook.com"],viator:["viator.com"],getyourguide:["getyourguide.com"]};
function resolve(provider:AffiliateProvider,destination:string):string|null {const raw=process.env[CONFIG[provider].env]?.trim();if(!raw)return null;try{const url=new URL(raw.replaceAll("{destination}",encodeURIComponent(destination)));if(url.protocol!=="https:"||!HOSTS[provider].some(host=>url.hostname===host||url.hostname.endsWith("."+host)))return null;return url.toString();}catch{return null;}}
export function getAffiliateLinks(destination:string):AffiliateLink[]{const clean=destination.trim().slice(0,100);if(!clean)return[];return(Object.keys(CONFIG) as AffiliateProvider[]).flatMap(provider=>{const href=resolve(provider,clean);return href?[{provider,label:CONFIG[provider].label,href,description:CONFIG[provider].description}]:[];});}
export function affiliateProviderStatus(){return(Object.keys(CONFIG) as AffiliateProvider[]).map(provider=>({provider,label:CONFIG[provider].label,configured:Boolean(resolve(provider,"Paris"))}));}
