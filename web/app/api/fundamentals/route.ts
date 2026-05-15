import { NextRequest, NextResponse } from "next/server";
import { getFundamentals, mapLimit } from "@/lib/yahoo";
import { scoreCompany } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ticker = req.nextUrl.searchParams.get("ticker");
  const tickers = req.nextUrl.searchParams.get("tickers");

  if (ticker) {
    try {
      const f = await getFundamentals(ticker);
      return NextResponse.json({ fundamentals: f, verdict: scoreCompany(f) });
    } catch (e) {
      return NextResponse.json({ error: (e as Error).message }, { status: 502 });
    }
  }
  if (tickers) {
    const list = tickers.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 30);
    const settled = await mapLimit(list, 1, async (t) => {
      const f = await getFundamentals(t);
      return { symbol: t, verdict: scoreCompany(f) };
    });
    const verdicts = settled.map((s, i) =>
      s.status === "fulfilled" ? s.value : { symbol: list[i], verdict: { tier: "unknown", score: 0, max: 5, checks: [] } }
    );
    return NextResponse.json({ verdicts });
  }
  return NextResponse.json({ error: "ticker or tickers required" }, { status: 400 });
}
