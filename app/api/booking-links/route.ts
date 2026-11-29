import {NextResponse} from "next/server";
import {z} from "zod";
import {getIgnavBookingLinks} from "@/lib/providers/ignav";
const schema=z.object({ignavId:z.string().min(8).max(128).regex(/^[a-zA-Z0-9_-]+$/)});
export async function POST(request:Request){try{const x=schema.parse(await request.json());return NextResponse.json({bookingLinks:await getIgnavBookingLinks(x.ignavId)});}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Booking lookup failed"},{status:400});}}