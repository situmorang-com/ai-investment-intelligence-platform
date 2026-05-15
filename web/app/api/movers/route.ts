import { NextResponse } from "next/server";
import { LQ45 } from "@/lib/data";
import { getQuote, mapLimit } from "@/lib/yahoo";

export const dynamic = "force-dynamic";

type CacheEntry = { ts: number; data: unknown };
let cache: CacheEntry | null = null;
const TTL_MS = 5 * 60 * 1000;

export async function GET() {
  if (cache && Date.now() - cache.ts < TTL_MS) return NextResponse.json(cache.data);
  const settled = await mapLimit(LQ45 as readonly string[] as string[], 2, getQuote);
  const quotes = settled
    .map((s) => s.status === "fulfilled" ? s.value : null)
    .filter((q): q is NonNullable<typeof q> => q != null);

  const byChange = [...quotes].sort((a, b) => b.changePct - a.changePct);
  const byDrawdown = quotes
    .map((q) => ({ q, dd: q.fiftyTwoWeekHigh ? (q.price - q.fiftyTwoWeekHigh) / q.fiftyTwoWeekHigh : 0 }))
    .sort((a, b) => a.dd - b.dd)
    .slice(0, 5)
    .map(({ q, dd }) => ({ ...q, drawdown: dd }));

  const data = {
    gainers: byChange.slice(0, 5),
    losers: byChange.slice(-5).reverse(),
    valueCandidates: byDrawdown,
    asOf: Date.now(),
  };
  cache = { ts: Date.now(), data };
  return NextResponse.json(data);
}
