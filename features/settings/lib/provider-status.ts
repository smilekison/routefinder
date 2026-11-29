export type ProviderStatus = { provider: string; configured: boolean; mode: "live" | "demo" | "unconfigured" };
export async function getProviderStatus(): Promise<ProviderStatus> {
 const response = await fetch("/api/health", { cache: "no-store" });
 if (!response.ok) throw new Error("Provider status is currently unavailable.");
 const data = await response.json();
 const configured = Boolean(data.configured);
 return { provider: String(data.provider ?? "none"), configured, mode: configured ? "live" : data.demoEnabled ? "demo" : "unconfigured" };
}
