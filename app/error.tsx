"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("RouteFinder route error", {
      message: error.message,
      digest: error.digest,
    });
  }, [error]);

  return (
    <main className="system-state" role="alert">
      <span className="system-state-icon"><AlertTriangle size={24} /></span>
      <p className="eyebrow">SOMETHING WENT WRONG</p>
      <h1>We couldn't load this page.</h1>
      <p>The page hit an unexpected problem. Your saved browser data has not been intentionally changed.</p>
      <div className="system-state-actions">
        <button className="btn" type="button" onClick={reset}><RefreshCw size={15} /> Try again</button>
        <Link href="/" className="text-link">Return to overview</Link>
      </div>
      {error.digest && <small className="system-error-reference">Reference: {error.digest}</small>}
    </main>
  );
}
