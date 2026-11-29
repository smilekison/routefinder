import Link from "next/link";
import { EmptyState } from "@/features/shared/components/empty-state";
export function CompareEmptyState() { return <EmptyState icon="⇄" title="Nothing to compare yet" description="Save up to four journeys from your results, then compare price, duration and connection risk side by side." action={<Link className="btn" href="/search">Find journeys</Link>}/>; }
