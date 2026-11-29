import type { Metadata } from "next";
import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { DirectoryWorkspace } from "@/features/directory/components/directory-workspace";

export const metadata: Metadata = {
  title: "Airport and airline directory",
  description: "Search airport codes, airport names, cities, countries, airline codes and official airline websites."
};

export default function DirectoryPage() {
  return <Shell>
    <PageHeading eyebrow="AVIATION REFERENCE" title="Airport & airline directory" description="A searchable reference for airport identities, airline codes and the global aviation network."/>
    <DirectoryWorkspace/>
  </Shell>;
}
