import { NextRequest, NextResponse } from "next/server";
import { getQuote, mapLimit } from "@/lib/yahoo";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const tickersParam = req.nextUrl.searchParams.get("tickers");
  if (!tickersParam) return NextResponse.json({ error: "tickers required" }, { status: 400 });
  const tickers = tickersParam.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 30);
  const settled = await mapLimit(tickers, 1, getQuote);
  const data = settled.map((s, i) =>
    s.status === "fulfilled" ? s.value : { symbol: tickers[i], error: (s.reason as Error)?.message ?? "error" }
  );
  return NextResponse.json({ quotes: data });
}
