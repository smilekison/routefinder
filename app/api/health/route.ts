import { NextResponse } from "next/server";
export async function GET() {
 const ignav = Boolean(process.env.IGNAV_API_KEY);
 const amadeus = Boolean(process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET);
 const demo = !ignav && !amadeus && process.env.ENABLE_DEMO_RESULTS !== "false";
 return NextResponse.json({ status: "ok", configured: ignav || amadeus, demoEnabled: demo, provider: ignav ? "ignav" : amadeus ? "amadeus" : demo ? "demo" : "none", providers: { ignav, amadeus, demo }, timestamp: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
