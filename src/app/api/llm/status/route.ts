import { NextResponse } from "next/server";
import { getServerDefaultStatus } from "@/lib/llm/server-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getServerDefaultStatus(), {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
