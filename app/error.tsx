"use client";
import { useEffect } from "react";
export default function RouteError({error,reset}:{error:Error & {digest?:string};reset:()=>void}) {
 useEffect(() => { console.error("RouteFinder route error",error); },[error]);
 return <main className="system-state"><span className="system-state-icon">!</span><p className="eyebrow">SOMETHING WENT WRONG</p><h1>We couldn't load this page.</h1><p>The page hit an unexpected problem. Your saved browser data has not been intentionally changed.</p><button className="btn" onClick={() => reset()}>Try again</button><a href="/" className="text-link">Return to overview</a></main>;
}
