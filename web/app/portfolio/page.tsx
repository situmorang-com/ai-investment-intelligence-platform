"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { formatIDR } from "@/lib/scoring";

type Position = { symbol: string; shares: number; avgCost: number };
type Quote = { symbol: string; name: string; price: number; changePct: number };

const STORAGE_KEY = "portfolio.v1";

function fmt(n: number, d = 0) {
  if (!isFinite(n)) return "—";
  return n.toLocaleString("en-US", { maximumFractionDigits: d });
}

export default function Portfolio() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [sym, setSym] = useState("");
  const [shares, setShares] = useState("");
  const [cost, setCost] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setPositions(JSON.parse(raw));
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(positions)); } catch {}
  }, [positions]);

  useEffect(() => {
    if (positions.length === 0) { setQuotes({}); return; }
    let cancelled = false;
    async function load() {
      const tickers = positions.map((p) => p.symbol).join(",");
      try {
        const r = await fetch(`/api/quotes?tickers=${encodeURIComponent(tickers)}`).then((r) => r.json());
        if (cancelled) return;
        const m: Record<string, Quote> = {};
        for (const q of r.quotes ?? []) if (!q.error) m[q.symbol] = q;
        setQuotes(m);
      } catch {}
    }
    load();
    const t = setInterval(load, 60_000);
    return () => { cancelled = true; clearInterval(t); };
  }, [positions]);

  function add(e: React.FormEvent) {
    e.preventDefault();
    let s = sym.trim().toUpperCase();
    const sh = parseFloat(shares);
    const c = parseFloat(cost);
    if (!s || !isFinite(sh) || sh <= 0 || !isFinite(c) || c <= 0) return;
    if (!s.includes(".") && s !== "^JKSE") s = `${s}.JK`;
    const existing = positions.find((p) => p.symbol === s);
    if (existing) {
      const totalShares = existing.shares + sh;
      const newAvg = (existing.shares * existing.avgCost + sh * c) / totalShares;
      setPositions(positions.map((p) => p.symbol === s ? { ...p, shares: totalShares, avgCost: newAvg } : p));
    } else {
      setPositions([...positions, { symbol: s, shares: sh, avgCost: c }]);
    }
    setSym(""); setShares(""); setCost("");
  }
  function remove(s: string) { setPositions(positions.filter((p) => p.symbol !== s)); }

  const enriched = useMemo(() => positions.map((p) => {
    const q = quotes[p.symbol];
    const price = q?.price ?? 0;
    const mv = price * p.shares;
    const costBasis = p.avgCost * p.shares;
    const pnl = mv - costBasis;
    const pnlPct = costBasis > 0 ? (pnl / costBasis) * 100 : 0;
    return { ...p, name: q?.name ?? p.symbol, price, changePct: q?.changePct ?? 0, mv, costBasis, pnl, pnlPct };
  }), [positions, quotes]);

  const totalMV = enriched.reduce((a, b) => a + b.mv, 0);
  const totalCost = enriched.reduce((a, b) => a + b.costBasis, 0);
  const totalPnl = totalMV - totalCost;
  const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;
  const dayPnl = enriched.reduce((a, b) => a + (b.mv * b.changePct) / 100, 0);

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <Link href="/" className="text-sm text-neutral-400 hover:text-neutral-200">← Home</Link>
        <h1 className="mt-2 text-2xl font-bold">Portfolio</h1>
        <p className="text-sm text-neutral-400">Local-only. Cost basis & P&L recompute every 60s with live quotes.</p>

        <section className="mt-4 grid gap-3 sm:grid-cols-4">
          <Stat label="Market value" value={formatIDR(totalMV)} />
          <Stat label="Cost basis"   value={formatIDR(totalCost)} />
          <Stat label="Unrealized P&L" value={`${formatIDR(totalPnl)} (${totalPnlPct >= 0 ? "+" : ""}${totalPnlPct.toFixed(2)}%)`}
                tone={totalPnl >= 0 ? "good" : "bad"} />
          <Stat label="Today's P&L" value={`${formatIDR(dayPnl)}`} tone={dayPnl >= 0 ? "good" : "bad"} />
        </section>

        <section className="mt-6 rounded-lg border border-neutral-800 bg-neutral-900/50 p-4">
          <h2 className="text-sm font-medium text-neutral-300">Add position</h2>
          <form onSubmit={add} className="mt-2 grid gap-2 sm:grid-cols-4">
            <input value={sym} onChange={(e) => setSym(e.target.value)} placeholder="Ticker (BBCA)" className="rounded border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm" />
            <input value={shares} onChange={(e) => setShares(e.target.value)} placeholder="Shares" inputMode="decimal" className="rounded border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm" />
            <input value={cost} onChange={(e) => setCost(e.target.value)} placeholder="Avg cost (IDR per share)" inputMode="decimal" className="rounded border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm" />
            <button className="rounded bg-emerald-500 px-3 py-1.5 text-sm font-medium text-neutral-950 hover:bg-emerald-400">Add / Increase</button>
          </form>
        </section>

        <div className="mt-6 overflow-x-auto rounded-lg border border-neutral-800">
          <table className="w-full text-sm">
            <thead className="bg-neutral-900 text-neutral-400">
              <tr>
                <th className="px-3 py-2 text-left">Ticker</th>
                <th className="px-3 py-2 text-right">Shares</th>
                <th className="px-3 py-2 text-right">Avg cost</th>
                <th className="px-3 py-2 text-right">Price</th>
                <th className="px-3 py-2 text-right">Day %</th>
                <th className="px-3 py-2 text-right">Market value</th>
                <th className="px-3 py-2 text-right">Weight</th>
                <th className="px-3 py-2 text-right">P&L</th>
                <th className="px-3 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {enriched.map((r) => (
                <tr key={r.symbol} className="border-t border-neutral-800 hover:bg-neutral-900/40">
                  <td className="px-3 py-2 font-mono">
                    <Link href={`/stock/${encodeURIComponent(r.symbol)}`} className="text-emerald-300 hover:underline">{r.symbol}</Link>
                    <div className="text-xs text-neutral-500">{r.name}</div>
                  </td>
                  <td className="px-3 py-2 text-right">{fmt(r.shares)}</td>
                  <td className="px-3 py-2 text-right">{fmt(r.avgCost, 2)}</td>
                  <td className="px-3 py-2 text-right">{r.price ? fmt(r.price, 2) : "—"}</td>
                  <td className={`px-3 py-2 text-right ${r.changePct >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {r.changePct >= 0 ? "+" : ""}{r.changePct.toFixed(2)}%
                  </td>
                  <td className="px-3 py-2 text-right">{formatIDR(r.mv)}</td>
                  <td className="px-3 py-2 text-right text-neutral-400">{totalMV ? ((r.mv / totalMV) * 100).toFixed(1) + "%" : "—"}</td>
                  <td className={`px-3 py-2 text-right ${r.pnl >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {formatIDR(r.pnl)} <span className="text-xs opacity-70">({r.pnlPct >= 0 ? "+" : ""}{r.pnlPct.toFixed(2)}%)</span>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button onClick={() => remove(r.symbol)} className="text-neutral-500 hover:text-rose-400">×</button>
                  </td>
                </tr>
              ))}
              {enriched.length === 0 && (
                <tr><td colSpan={9} className="px-3 py-6 text-center text-neutral-500">No positions yet. Add one above.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "good" | "bad" }) {
  const color = tone === "good" ? "text-emerald-300" : tone === "bad" ? "text-rose-300" : "text-neutral-100";
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-3">
      <div className="text-xs text-neutral-500">{label}</div>
      <div className={`mt-1 text-lg font-semibold ${color}`}>{value}</div>
    </div>
  );
}
