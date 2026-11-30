"use client";
export default function GlobalError({reset}:{error:Error & {digest?:string};reset:()=>void}) {
 return <html lang="en"><body><main className="system-state"><span className="system-state-icon">!</span><p className="eyebrow">APPLICATION ERROR</p><h1>RouteFinder needs to restart this view.</h1><p>An unexpected application error occurred.</p><button className="btn" onClick={() => reset()}>Reload application view</button></main></body></html>;
}
