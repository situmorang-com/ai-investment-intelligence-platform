import { NextRequest, NextResponse } from "next/server";
import { getChart } from "@/lib/yahoo";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ticker = req.nextUrl.searchParams.get("ticker");
  const range = req.nextUrl.searchParams.get("range") ?? "1d";
  const interval = req.nextUrl.searchParams.get("interval") ?? (range === "1d" ? "5m" : "1d");
  if (!ticker) return NextResponse.json({ error: "ticker required" }, { status: 400 });
  try {
    const c = await getChart(ticker, range, interval);
    return NextResponse.json(c);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
