import type {RouteOption} from "../types";
export type SortMode="CHEAPEST"|"FASTEST"|"BALANCED";
const riskPenalty:Record<RouteOption["risk"],number>={LOW:0,MEDIUM:25,HIGH:100};
export function rankRoutes(routes:RouteOption[],mode:SortMode="CHEAPEST"){
 return [...routes].sort((a,b)=>{
  if(mode==="FASTEST")return a.durationMinutes-b.durationMinutes||a.totalCost-b.totalCost||riskPenalty[a.risk]-riskPenalty[b.risk];
  if(mode==="BALANCED")return score(a)-score(b)||a.totalCost-b.totalCost||a.durationMinutes-b.durationMinutes;
  return a.totalCost-b.totalCost||a.durationMinutes-b.durationMinutes||riskPenalty[a.risk]-riskPenalty[b.risk];
 });
}
function score(route:RouteOption){
 const durationCost=(Math.max(0,route.durationMinutes)/60)*5;
 const selfTransferPenalty=route.selfTransfer?30:0;
 const estimatePenalty=route.dataQuality==="ESTIMATE"?20:0;
 return route.totalCost+durationCost+riskPenalty[route.risk]+selfTransferPenalty+estimatePenalty;
}
export function estimateConnectionRisk(arrival:string,departure:string,selfTransfer:boolean):"LOW"|"MEDIUM"|"HIGH"{
 if(!selfTransfer)return "LOW";
 const gap=(new Date(departure).getTime()-new Date(arrival).getTime())/60000;
 if(!Number.isFinite(gap)||gap<0||gap<180)return "HIGH";
 if(gap<360)return "MEDIUM";
 return "LOW";
}
