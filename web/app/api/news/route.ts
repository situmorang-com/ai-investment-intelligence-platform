import { NextRequest, NextResponse } from "next/server";
import { getNews } from "@/lib/yahoo";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ticker = req.nextUrl.searchParams.get("ticker");
  if (!ticker) return NextResponse.json({ error: "ticker required" }, { status: 400 });
  const items = await getNews(ticker);
  return NextResponse.json({ items });
}
