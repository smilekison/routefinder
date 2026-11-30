import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { SavedRoutesWorkspace } from "@/features/saved/components/saved-routes-workspace";

export default function SavedPage() {
  return <Shell>
    <PageHeading eyebrow="YOUR COLLECTION" title="Saved journeys" description="Search, sort and shortlist the routes worth revisiting. Your saved collection stays on this device." />
    <SavedRoutesWorkspace />
  </Shell>;
}
