import {NextResponse} from "next/server";
import {runSearch} from "@/lib/search";
export async function POST(request:Request){try{const body=await request.json();const result=await runSearch(body);return NextResponse.json(result);}catch(error){const message=error instanceof Error?error.message:"Unexpected search error";return NextResponse.json({error:message},{status:400});}}
