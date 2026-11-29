import Link from "next/link";
import { EmptyState } from "@/features/shared/components/empty-state";
export function ResultsEmptyState({ filtered = false }: { filtered?: boolean }) {
 return <EmptyState icon="✈" title={filtered ? "No routes match these filters" : "No routes found yet"} description={filtered ? "Try widening the price, duration or airline filters." : "Start with a new search or check your provider configuration."} action={<Link className="btn secondary" href="/search">Build a new search</Link>} />;
}
