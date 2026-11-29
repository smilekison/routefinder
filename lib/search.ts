import { z } from "zod";
import type { SearchRequest } from "./types";
import { searchAmadeus } from "./providers/amadeus";
import { searchIgnav } from "./providers/ignav";
import { demoRoutes } from "./providers/demo";
import { rankRoutes } from "./engine/optimizer";

const schema = z.object({
  origins: z.array(z.string().regex(/^[A-Z]{3}$/)).min(1).max(5),
  destination: z.string().regex(/^[A-Z]{3}$/),
  departureDate: z.string().date(),
  adults: z.number().int().min(1).max(9),
  checkedBags: z.number().int().min(0).max(5),
  allowSelfTransfer: z.boolean(),
  allowGround: z.boolean(),
  currency: z.string().length(3),
});

export async function runSearch(input: unknown) {
  const req = schema.parse(input) as SearchRequest;

  // Prefer the self-serve Ignav fare API. Amadeus remains an optional legacy adapter.
  if (process.env.IGNAV_API_KEY) {
    const routes = await searchIgnav(req);
    return {
      provider: "ignav",
      routes: rankRoutes(routes),
      notice: "Live fare search via Ignav. Prices and availability can change; verify the final fare, baggage and ticket conditions with the booking provider.",
    };
  }

  if (process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET) {
    const routes = await searchAmadeus(req);
    return {
      provider: "amadeus",
      routes: rankRoutes(routes),
      notice: "Offers returned by the configured Amadeus endpoint. Verify final fare, baggage and ticket conditions before booking.",
    };
  }

  if (process.env.ENABLE_DEMO_RESULTS === "true") {
    return {
      provider: "demo",
      routes: rankRoutes(demoRoutes(req)),
      notice: "Demo scenarios only — no live availability or bookable prices. Add IGNAV_API_KEY to enable live fare search.",
    };
  }

  throw new Error("No flight provider configured. Add IGNAV_API_KEY or explicitly enable demo mode.");
}
