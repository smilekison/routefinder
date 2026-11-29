import Link from "next/link";
import { EmptyState } from "@/features/shared/components/empty-state";
export function SavedEmptyState() { return <EmptyState icon="⌑" title="Your shortlist starts here" description="Save interesting itineraries from your search results to compare them later." action={<Link href="/search" className="btn">Search flights</Link>} />; }
