"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LQ45 } from "@/lib/data";
import { VerdictDot } from "@/components/VerdictBadge";

type Row = {
  symbol: string;
  verdict: { tier: "healthy" | "watch" | "avoid" | "unknown"; score: number; max: number };
  fundamentals?: {
    trailingPE: number | null;
    returnOnEquity: number | null;
    dividendYield: number | null;
    profitMargin: number | null;
    marketCap: number | null;
  };
  quote?: { price: number; changePct: number; fiftyTwoWeekHigh: number };
};

const TIER_RANK = { healthy: 0, watch: 1, avoid: 2, unknown: 3 } as const;

export default function Screener() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  // filters
  const [tierFilter, setTierFilter] = useState<"all" | "healthy" | "watch">("all");
  const [maxPE, setMaxPE] = useState<number>(30);
  const [minROE, setMinROE] = useState<number>(0);
  const [minDiv, setMinDiv] = useState<number>(0);
  const [minDrawdown, setMinDrawdown] = useState<number>(0);
  const [sortBy, setSortBy] = useState<"verdict" | "pe" | "roe" | "div" | "drawdown">("verdict");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        // batch in chunks of 15 to keep Yahoo happy
        const chunks: string[][] = [];
        for (let i = 0; i < LQ45.length; i += 15) chunks.push(LQ45.slice(i, i + 15));

        const aggregated: Row[] = [];
        for (const ch of chunks) {
          const tickers = ch.join(",");
          const [fRes, qRes] = await Promise.all([
            fetch(`/api/fundamentals?tickers=${encodeURIComponent(tickers)}`).then((r) => r.json()),
            fetch(`/api/quotes?tickers=${encodeURIComponent(tickers)}`).then((r) => r.json()),
          ]);
          if (cancelled) return;

          // We don't get full fundamentals back in batch — refetch one-by-one only on screener for the headline metrics
          for (const v of fRes.verdicts ?? []) {
            const q = (qRes.quotes ?? []).find((x: { symbol: string }) => x.symbol === v.symbol);
            aggregated.push({
              symbol: v.symbol,
              verdict: v.verdict,
              quote: q && !q.error ? { price: q.price, changePct: q.changePct, fiftyTwoWeekHigh: q.fiftyTwoWeekHigh } : undefined,
            });
          }
          setRows([...aggregated]); // progressive render
        }

        // Second pass: fetch full fundamentals per ticker for table columns. Done serially via cache.
        for (const r of aggregated) {
          if (cancelled) return;
          try {
            const fr = await fetch(`/api/fundamentals?ticker=${encodeURIComponent(r.symbol)}`).then((x) => x.json());
            if (fr.fundamentals) {
              r.fundamentals = {
                trailingPE: fr.fundamentals.trailingPE,
                returnOnEquity: fr.fundamentals.returnOnEquity,
                dividendYield: fr.fundamentals.dividendYield,
                profitMargin: fr.fundamentals.profitMargin,
                marketCap: fr.fundamentals.marketCap,
              };
              setRows([...aggregated]);
            }
          } catch {}
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    const arr = rows.filter((r) => {
      if (tierFilter !== "all" && r.verdict.tier !== tierFilter) return false;
      if (r.fundamentals?.trailingPE != null && r.fundamentals.trailingPE > maxPE) return false;
      if (minROE > 0 && (r.fundamentals?.returnOnEquity ?? 0) * 100 < minROE) return false;
      if (minDiv > 0 && (r.fundamentals?.dividendYield ?? 0) * 100 < minDiv) return false;
      if (minDrawdown > 0 && r.quote && r.quote.fiftyTwoWeekHigh) {
        const dd = ((r.quote.price - r.quote.fiftyTwoWeekHigh) / r.quote.fiftyTwoWeekHigh) * 100;
        if (-dd < minDrawdown) return false;
      }
      return true;
    });
    arr.sort((a, b) => {
      if (sortBy === "verdict") return TIER_RANK[a.verdict.tier] - TIER_RANK[b.verdict.tier] || b.verdict.score - a.verdict.score;
      if (sortBy === "pe") return (a.fundamentals?.trailingPE ?? Infinity) - (b.fundamentals?.trailingPE ?? Infinity);
      if (sortBy === "roe") return (b.fundamentals?.returnOnEquity ?? -1) - (a.fundamentals?.returnOnEquity ?? -1);
      if (sortBy === "div") return (b.fundamentals?.dividendYield ?? 0) - (a.fundamentals?.dividendYield ?? 0);
      if (sortBy === "drawdown") {
        const dd = (r: Row) => r.quote ? (r.quote.price - r.quote.fiftyTwoWeekHigh) / (r.quote.fiftyTwoWeekHigh || 1) : 0;
        return dd(a) - dd(b);
      }
      return 0;
    });
    return arr;
  }, [rows, tierFilter, maxPE, minROE, minDiv, minDrawdown, sortBy]);

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <Link href="/" className="text-sm text-neutral-400 hover:text-neutral-200">← Home</Link>
        <h1 className="mt-2 text-2xl font-bold">LQ45 screener</h1>
        <p className="text-sm text-neutral-400">Run the Lo Kheng Hong scorecard across the 45 most-liquid IDX names. {loading ? `Loading ${rows.length}/${LQ45.length}…` : `${filtered.length} / ${rows.length} pass filters.`}</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5 rounded-lg border border-neutral-800 bg-neutral-900/50 p-4">
          <FilterField label="Verdict">
            <select value={tierFilter} onChange={(e) => setTierFilter(e.target.value as typeof tierFilter)} className="w-full rounded border border-neutral-700 bg-neutral-900 px-2 py-1 text-sm">
              <option value="all">All</option>
              <option value="healthy">Healthy only</option>
              <option value="watch">Watch+</option>
            </select>
          </FilterField>
          <FilterField label={`Max P/E (${maxPE})`}>
            <input type="range" min={5} max={50} value={maxPE} onChange={(e) => setMaxPE(+e.target.value)} className="w-full" />
          </FilterField>
          <FilterField label={`Min ROE % (${minROE})`}>
            <input type="range" min={0} max={40} value={minROE} onChange={(e) => setMinROE(+e.target.value)} className="w-full" />
          </FilterField>
          <FilterField label={`Min div yield % (${minDiv})`}>
            <input type="range" min={0} max={15} value={minDiv} onChange={(e) => setMinDiv(+e.target.value)} className="w-full" />
          </FilterField>
          <FilterField label={`Min 52w drawdown % (${minDrawdown})`}>
            <input type="range" min={0} max={60} value={minDrawdown} onChange={(e) => setMinDrawdown(+e.target.value)} className="w-full" />
          </FilterField>
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-neutral-800">
          <table className="w-full text-sm">
            <thead className="bg-neutral-900 text-neutral-400">
              <tr>
                <th className="px-3 py-2 text-center">●</th>
                <th className="px-3 py-2 text-left">Ticker</th>
                <th className="px-3 py-2 text-right cursor-pointer" onClick={() => setSortBy("verdict")}>Score</th>
                <th className="px-3 py-2 text-right cursor-pointer" onClick={() => setSortBy("pe")}>P/E</th>
                <th className="px-3 py-2 text-right cursor-pointer" onClick={() => setSortBy("roe")}>ROE</th>
                <th className="px-3 py-2 text-right cursor-pointer" onClick={() => setSortBy("div")}>Div yield</th>
                <th className="px-3 py-2 text-right cursor-pointer" onClick={() => setSortBy("drawdown")}>52w drawdown</th>
                <th className="px-3 py-2 text-right">Day %</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const dd = r.quote && r.quote.fiftyTwoWeekHigh ? ((r.quote.price - r.quote.fiftyTwoWeekHigh) / r.quote.fiftyTwoWeekHigh) * 100 : null;
                return (
                  <tr key={r.symbol} className="border-t border-neutral-800 hover:bg-neutral-900/40">
                    <td className="px-3 py-2 text-center"><VerdictDot tier={r.verdict.tier} /></td>
                    <td className="px-3 py-2 font-mono">
                      <Link href={`/stock/${encodeURIComponent(r.symbol)}`} className="text-emerald-300 hover:underline">{r.symbol}</Link>
                    </td>
                    <td className="px-3 py-2 text-right">{r.verdict.score}/{r.verdict.max}</td>
                    <td className="px-3 py-2 text-right">{r.fundamentals?.trailingPE != null ? r.fundamentals.trailingPE.toFixed(1) : "—"}</td>
                    <td className="px-3 py-2 text-right">{r.fundamentals?.returnOnEquity != null ? (r.fundamentals.returnOnEquity * 100).toFixed(1) + "%" : "—"}</td>
                    <td className="px-3 py-2 text-right">{r.fundamentals?.dividendYield != null && r.fundamentals.dividendYield > 0 ? (r.fundamentals.dividendYield * 100).toFixed(2) + "%" : "—"}</td>
                    <td className={`px-3 py-2 text-right ${dd != null && dd <= -20 ? "text-amber-300" : "text-neutral-300"}`}>{dd != null ? dd.toFixed(1) + "%" : "—"}</td>
                    <td className={`px-3 py-2 text-right ${r.quote ? (r.quote.changePct >= 0 ? "text-emerald-400" : "text-rose-400") : ""}`}>
                      {r.quote ? `${r.quote.changePct >= 0 ? "+" : ""}${r.quote.changePct.toFixed(2)}%` : "—"}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && !loading && (
                <tr><td colSpan={8} className="px-3 py-6 text-center text-neutral-500">No tickers pass these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-xs text-neutral-500">{label}</div>
      <div className="mt-1">{children}</div>
    </label>
  );
}
