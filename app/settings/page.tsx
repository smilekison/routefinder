import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { SectionCard } from "@/features/shared/components/section-card";
import { ProviderStatusPanel } from "@/features/settings/components/provider-status-panel";
import { SearchBudgetPanel } from "@/features/settings/components/search-budget-panel";
import { InlineAlert } from "@/features/shared/components/inline-alert";

export default function SettingsPage() {
  return (
    <Shell>
      <PageHeading
        eyebrow="CONFIGURATION"
        title="Provider settings"
        description="Control how RouteFinder uses live search providers, conserve API quota and test product workflows without consuming live fare requests."
      />
      <SectionCard title="Provider readiness" description="Configuration is checked server-side; credentials are never sent to the browser.">
        <ProviderStatusPanel />
      </SectionCard>
      <SectionCard title="Search request budget" description="Understand live request costs and choose safe testing defaults.">
        <SearchBudgetPanel />
      </SectionCard>
      <SectionCard title="Ignav flight fares" description="Configure your own provider key in the server environment.">
        <p className="muted">Add your key to your deployment environment as IGNAV_API_KEY. The key is read only by server-side routes and must never use a NEXT_PUBLIC_ prefix.</p>
        <pre className="code-panel">IGNAV_API_KEY=your_key_here{"\n"}ROUTEFINDER_MAX_HUBS=3{"\n"}ROUTEFINDER_SEARCH_CACHE_TTL_SECONDS=900</pre>
        <p><a className="text-link" href="https://ignav.com/signup" target="_blank" rel="noreferrer">Create an API account ↗</a> · <a className="text-link" href="https://ignav.com/docs" target="_blank" rel="noreferrer">Read API documentation ↗</a></p>
      </SectionCard>
      <SectionCard title="Connection discovery" description="Balance wider route discovery against upstream provider usage.">
        <p className="muted">Each intermediate hub requires additional live requests. Use the direct-only or low-quota profile while developing UI features. Increase route discovery only when you need it. Separate tickets are not protected connections and transfer requirements must be checked before booking.</p>
      </SectionCard>
      <InlineAlert tone="info">Use the built-in demo and local preview modes for routine interface testing. Demo prices are illustrative only and never represent live inventory.</InlineAlert>
    </Shell>
  );
}
