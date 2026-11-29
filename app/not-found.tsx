import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="system-state">
      <span className="system-state-icon"><Compass size={25} /></span>
      <p className="eyebrow">404 · WRONG TURN</p>
      <h1>This route doesn't exist.</h1>
      <p>The page may have moved, or the link may be out of date. Head back to your travel workspace and continue exploring.</p>
      <Link className="btn" href="/"><ArrowLeft size={15} /> Back to RouteFinder</Link>
    </main>
  );
}
