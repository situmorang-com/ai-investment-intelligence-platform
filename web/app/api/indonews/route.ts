import { NextRequest, NextResponse } from "next/server";
import { getIndoNews } from "@/lib/yahoo";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ticker = req.nextUrl.searchParams.get("ticker") ?? "^JKSE";
  const items = await getIndoNews(ticker, 10);
  return NextResponse.json({ items });
}
