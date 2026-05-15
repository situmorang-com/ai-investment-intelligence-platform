"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DEFAULT_WATCHLIST, SECTORS } from "@/lib/data";
import { Sparkline } from "@/components/Sparkline";
import { VerdictDot } from "@/components/VerdictBadge";
import { MacroStrip } from "@/components/MacroStrip";
import { MoversPanel } from "@/components/MoversPanel";
import { IndoNewsPanel } from "@/components/IndoNewsPanel";
import { LessonOfTheDay } from "@/components/LessonOfTheDay";

type VerdictTier = "healthy" | "watch" | "avoid" | "unknown";
type VerdictSummary = { tier: VerdictTier; score: number; max: number };

type Quote = {
  symbol: string;
  name: string;
  currency: string;
  price: number;
  previousClose: number;
  change: number;
  changePct: number;
  dayHigh: number;
  dayLow: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  volume: number;
  error?: string;
};

const SPARK_CACHE_TTL = 30 * 60 * 1000;
const sparkCache = new Map<string, { ts: number; pts: number[] }>();

const STORAGE_KEY = "watchlist.v1";

function fmt(n: number, digits = 0) {
  if (!isFinite(n)) return "—";
  return n.toLocaleString("en-US", { maximumFractionDigits: digits });
}

export default function Dashboard() {
  const [watchlist, setWatchlist] = useState<string[]>(DEFAULT_WATCHLIST.slice());
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [verdicts, setVerdicts] = useState<Record<string, VerdictSummary>>({});
  const [sparks, setSparks] = useState<Record<string, number[]>>({});
  const [ihsg, setIhsg] = useState<Quote | null>(null);
  const [ihsgPoints, setIhsgPoints] = useState<number[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState<"symbol" | "changePct" | "drawdown" | "health">("symbol");

  // load watchlist from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) setWatchlist(parsed);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(watchlist)); } catch {}
  }, [watchlist]);

  // fetch quotes + IHSG
  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const tickers = watchlist.join(",");
        const [qres, ires, cres] = await Promise.all([
          fetch(`/api/quotes?tickers=${encodeURIComponent(tickers)}`).then((r) => r.json()),
          fetch(`/api/quote?ticker=^JKSE`).then((r) => r.json()),
          fetch(`/api/chart?ticker=^JKSE&range=1d&interval=5m`).then((r) => r.json()),
        ]);
        if (cancelled) return;
        const map: Record<string, Quote> = {};
        for (const q of qres.quotes ?? []) map[q.symbol] = q;
        setQuotes(map);
        setIhsg(ires);
        setIhsgPoints(((cres.closes ?? []) as (number | null)[]).filter((n): n is number => typeof n === "number"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    const t = setInterval(load, 60_000);
    return () => { cancelled = true; clearInterval(t); };
  }, [watchlist]);

  // Per-ticker sparkline (1mo daily), cached 30min in module memory.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const next: Record<string, number[]> = {};
      for (const t of watchlist) {
        const cached = sparkCache.get(t);
        if (cached && Date.now() - cached.ts < SPARK_CACHE_TTL) { next[t] = cached.pts; continue; }
        try {
          const r = await fetch(`/api/chart?ticker=${encodeURIComponent(t)}&range=1mo&interval=1d`).then((r) => r.json());
          const pts = ((r.closes ?? []) as (number | null)[]).filter((n): n is number => typeof n === "number");
          sparkCache.set(t, { ts: Date.now(), pts });
          next[t] = pts;
          if (cancelled) return;
          setSparks((s) => ({ ...s, [t]: pts }));
        } catch {}
      }
      if (!cancelled) setSparks((s) => ({ ...s, ...next }));
    })();
    return () => { cancelled = true; };
  }, [watchlist]);

  // Fundamentals refresh much less often (hourly) — fetch on watchlist change only.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch(`/api/fundamentals?tickers=${encodeURIComponent(watchlist.join(","))}`).then((r) => r.json());
        if (cancelled) return;
        const map: Record<string, VerdictSummary> = {};
        for (const v of r.verdicts ?? []) map[v.symbol] = { tier: v.verdict.tier, score: v.verdict.score, max: v.verdict.max };
        setVerdicts(map);
      } catch {}
    })();
    return () => { cancelled = true; };
  }, [watchlist]);

  const sorted = useMemo(() => {
    const arr = watchlist.map((s) => quotes[s]).filter(Boolean) as Quote[];
    if (sortKey === "changePct") arr.sort((a, b) => b.changePct - a.changePct);
    else if (sortKey === "drawdown") {
      const dd = (q: Quote) => (q.fiftyTwoWeekHigh ? (q.price - q.fiftyTwoWeekHigh) / q.fiftyTwoWeekHigh : 0);
      arr.sort((a, b) => dd(a) - dd(b));
    } else if (sortKey === "health") {
      const rank: Record<VerdictTier, number> = { healthy: 0, watch: 1, avoid: 2, unknown: 3 };
      arr.sort((a, b) => {
        const ra = rank[verdicts[a.symbol]?.tier ?? "unknown"];
        const rb = rank[verdicts[b.symbol]?.tier ?? "unknown"];
        if (ra !== rb) return ra - rb;
        return (verdicts[b.symbol]?.score ?? 0) - (verdicts[a.symbol]?.score ?? 0);
      });
    } else arr.sort((a, b) => a.symbol.localeCompare(b.symbol));
    return arr;
  }, [watchlist, quotes, sortKey, verdicts]);

  function addTicker(e: React.FormEvent) {
    e.preventDefault();
    let v = input.trim().toUpperCase();
    if (!v) return;
    if (!v.includes(".") && v !== "^JKSE") v = `${v}.JK`;
    if (!watchlist.includes(v)) setWatchlist([...watchlist, v]);
    setInput("");
  }
  function removeTicker(t: string) {
    setWatchlist(watchlist.filter((s) => s !== t));
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-sm text-neutral-400 hover:text-neutral-200">← Home</Link>
          <div className="text-xs text-neutral-500">{loading ? "Loading…" : "Auto-refresh 60s"}</div>
        </div>

        {!loading && !ihsg && (
          <div className="mt-3 rounded border border-amber-700/40 bg-amber-900/20 p-3 text-sm text-amber-200">
            Yahoo Finance is rate-limiting requests from this IP. Data will return as the throttle window resets, or wire a paid API (Sectors.app, OHLC.dev) by editing <span className="font-mono">lib/yahoo.ts</span>.
          </div>
        )}

        {/* Macro drivers */}
        <div className="mt-4"><MacroStrip /></div>

        {/* Lesson of the day */}
        <div className="mt-4"><LessonOfTheDay /></div>

        {/* IHSG */}
        <section className="mt-4 rounded-lg border border-neutral-800 bg-neutral-900/50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-widest text-emerald-400">IHSG · ^JKSE</div>
              <div className="mt-1 text-3xl font-bold">{ihsg ? fmt(ihsg.price, 2) : "—"}</div>
              {ihsg && (
                <div className={`mt-1 text-sm ${ihsg.changePct >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  {ihsg.change >= 0 ? "+" : ""}{fmt(ihsg.change, 2)} ({ihsg.changePct.toFixed(2)}%)
                </div>
              )}
            </div>
            <Sparkline points={ihsgPoints} width={260} height={64} up={ihsg ? ihsg.changePct >= 0 : undefined} />
          </div>
        </section>

        {/* Watchlist */}
        <section id="screener" className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Watchlist</h2>
            <form onSubmit={addTicker} className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Add ticker (e.g., BBCA)"
                className="rounded border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm placeholder-neutral-500 focus:border-emerald-500 focus:outline-none"
              />
              <button className="rounded bg-emerald-500 px-3 py-1.5 text-sm font-medium text-neutral-950 hover:bg-emerald-400">Add</button>
            </form>
          </div>

          <div className="mt-3 flex gap-2 text-xs">
            <span className="text-neutral-500">Sort:</span>
            {(["symbol", "changePct", "drawdown", "health"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setSortKey(k)}
                className={`rounded px-2 py-0.5 ${sortKey === k ? "bg-neutral-800 text-emerald-300" : "text-neutral-400 hover:text-neutral-200"}`}
              >
                {k === "changePct" ? "Day %" : k === "drawdown" ? "52w drawdown" : k === "health" ? "Health" : "Symbol"}
              </button>
            ))}
          </div>

          <div className="mt-3 overflow-x-auto rounded-lg border border-neutral-800">
            <table className="w-full text-sm">
              <thead className="bg-neutral-900 text-neutral-400">
                <tr>
                  <th className="px-3 py-2 text-center font-medium" title="Lo Kheng Hong scorecard verdict">●</th>
                  <th className="px-3 py-2 text-left font-medium">Ticker</th>
                  <th className="px-3 py-2 text-left font-medium">Name</th>
                  <th className="px-3 py-2 text-right font-medium">Price</th>
                  <th className="px-3 py-2 text-right font-medium">Day %</th>
                  <th className="px-3 py-2 text-center font-medium">1mo</th>
                  <th className="px-3 py-2 text-right font-medium">52w drawdown</th>
                  <th className="px-3 py-2 text-right font-medium">Volume</th>
                  <th className="px-3 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((q) => {
                  const dd = q.fiftyTwoWeekHigh ? ((q.price - q.fiftyTwoWeekHigh) / q.fiftyTwoWeekHigh) * 100 : 0;
                  const v = verdicts[q.symbol];
                  return (
                    <tr key={q.symbol} className="border-t border-neutral-800 hover:bg-neutral-900/40">
                      <td className="px-3 py-2 text-center" title={v ? `${v.tier} (${v.score}/${v.max})` : "no data"}>
                        <VerdictDot tier={v?.tier ?? "unknown"} />
                      </td>
                      <td className="px-3 py-2 font-mono">
                        <Link href={`/stock/${encodeURIComponent(q.symbol)}`} className="text-emerald-300 hover:underline">
                          {q.symbol}
                        </Link>
                      </td>
                      <td className="px-3 py-2 text-neutral-300">{q.name}</td>
                      <td className="px-3 py-2 text-right">{fmt(q.price, 2)}</td>
                      <td className={`px-3 py-2 text-right ${q.changePct >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {q.changePct >= 0 ? "+" : ""}{q.changePct.toFixed(2)}%
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex justify-center">
                          <Sparkline points={sparks[q.symbol] ?? []} width={80} height={20}
                                     up={(() => { const pts = sparks[q.symbol]; return !!pts && pts.length > 1 && pts[pts.length - 1] >= pts[0]; })()} />
                        </div>
                      </td>
                      <td className={`px-3 py-2 text-right ${dd <= -20 ? "text-amber-300" : "text-neutral-300"}`}>
                        {dd.toFixed(1)}%
                      </td>
                      <td className="px-3 py-2 text-right text-neutral-400">{fmt(q.volume)}</td>
                      <td className="px-3 py-2 text-right">
                        <button onClick={() => removeTicker(q.symbol)} className="text-neutral-500 hover:text-rose-400">×</button>
                      </td>
                    </tr>
                  );
                })}
                {sorted.length === 0 && !loading && (
                  <tr><td colSpan={9} className="px-3 py-6 text-center text-neutral-500">Watchlist empty.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Movers across LQ45 */}
        <div className="mt-10">
          <h2 className="text-lg font-semibold">Today on LQ45</h2>
          <p className="mt-1 text-xs text-neutral-500">Movers and value candidates computed from the full LQ45 universe (5-min cached).</p>
          <div className="mt-3"><MoversPanel /></div>
        </div>

        {/* Indonesian news */}
        <div className="mt-10">
          <h2 className="text-lg font-semibold">Berita pasar</h2>
          <p className="mt-1 text-xs text-neutral-500">From Kontan / Bisnis / IDN Financials via Google News (Bahasa).</p>
          <div className="mt-3"><IndoNewsPanel ticker="^JKSE" title="IHSG & pasar IDX" /></div>
        </div>

        {/* Sectors */}
        <section id="sectors" className="mt-10">
          <h2 className="text-lg font-semibold">Sector heatmap</h2>
          <p className="mt-1 text-xs text-neutral-500">Day % across representative IDX names per sector.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SECTORS.map((s) => {
              const items = s.tickers.map((t) => quotes[t]).filter(Boolean) as Quote[];
              const avg = items.length ? items.reduce((a, b) => a + b.changePct, 0) / items.length : 0;
              return (
                <div key={s.name} className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-3">
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{s.name}</div>
                    <div className={`text-sm ${avg >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                      {avg >= 0 ? "+" : ""}{avg.toFixed(2)}%
                    </div>
                  </div>
                  <div className="mt-2 space-y-1 text-xs">
                    {s.tickers.map((t) => {
                      const q = quotes[t];
                      return (
                        <div key={t} className="flex justify-between">
                          <Link href={`/stock/${encodeURIComponent(t)}`} className="font-mono text-neutral-300 hover:text-emerald-300">{t}</Link>
                          <span className={q ? (q.changePct >= 0 ? "text-emerald-400" : "text-rose-400") : "text-neutral-600"}>
                            {q ? `${q.changePct >= 0 ? "+" : ""}${q.changePct.toFixed(2)}%` : "—"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
