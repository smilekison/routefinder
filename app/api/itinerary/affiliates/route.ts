import { NextRequest, NextResponse } from "next/server";
import { getAffiliateLinks } from "@/features/itinerary/lib/affiliates";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
 const destination = request.nextUrl.searchParams.get("destination")?.trim() ?? "";
 if (!destination || destination.length > 100 || /[\u0000-\u001f]/.test(destination)) {
  return NextResponse.json({ error: "A valid destination is required." }, { status: 400, headers: { "X-Content-Type-Options": "nosniff" } });
 }
 return NextResponse.json({ links: getAffiliateLinks(destination) }, {
  headers: { "Cache-Control": "private, max-age=300", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin" },
 });
}
