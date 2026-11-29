import Link from "next/link";
export function Shell({children}:{children:React.ReactNode}) {
 const links=[["/","Overview"],["/search","Search flights"],["/results","Route results"],["/saved","Saved routes"],["/settings","Settings"]];
 return <div className="shell"><aside className="sidebar"><div className="brand">✈ RouteFinder</div><div className="muted" style={{fontSize:11,letterSpacing:1.5,margin:"0 12px 12px"}}>WORKSPACE</div>{links.map(([href,label])=><Link className="nav" href={href} key={href}>{label}</Link>)}</aside><main className="main">{children}</main></div>;
}
