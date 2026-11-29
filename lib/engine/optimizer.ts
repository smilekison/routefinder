import type {RouteOption} from "../types";
export type SortMode="CHEAPEST"|"FASTEST"|"BALANCED";
export function rankRoutes(routes:RouteOption[],mode:SortMode="CHEAPEST"){return [...routes].sort((a,b)=>mode==="FASTEST"?(a.durationMinutes-b.durationMinutes||a.totalCost-b.totalCost):mode==="BALANCED"?score(a)-score(b):a.totalCost-b.totalCost);}
function score(r:RouteOption){return r.totalCost+(r.durationMinutes/60)*5+(r.risk==="HIGH"?100:r.risk==="MEDIUM"?25:0);}
export function estimateConnectionRisk(arrival:string,departure:string,selfTransfer:boolean):"LOW"|"MEDIUM"|"HIGH"{if(!selfTransfer)return "LOW";const gap=(new Date(departure).getTime()-new Date(arrival).getTime())/60000;if(!Number.isFinite(gap)||gap<0||gap<180)return "HIGH";if(gap<360)return "MEDIUM";return "LOW";}
