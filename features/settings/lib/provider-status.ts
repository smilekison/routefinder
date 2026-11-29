export type ProviderStatus = { provider: string; configured: boolean; mode: "live" | "demo" | "unconfigured" };
export async function getProviderStatus(): Promise<ProviderStatus> {
 const response = await fetch("/api/health", { cache: "no-store" });
 if (!response.ok) throw new Error("Provider status is currently unavailable.");
 const data = await response.json();
 const providers = data.providers ?? {};
 const configured = Boolean(providers.ignav || providers.amadeus || data.configured);
 const demoEnabled = Boolean(providers.demo || data.demoEnabled);
 return { provider: String(data.provider ?? "none"), configured: configured && data.provider !== "demo", mode: data.provider === "demo" || (!configured && demoEnabled) ? "demo" : configured ? "live" : "unconfigured" };
}
