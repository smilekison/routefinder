import Link from "next/link";
export default function NotFound() {
 return <main className="system-state"><span className="system-state-icon">404</span><p className="eyebrow">WRONG TURN</p><h1>This route doesn't exist.</h1><p>The page may have moved, or the link may be out of date.</p><Link className="btn" href="/">Back to RouteFinder</Link></main>;
}
