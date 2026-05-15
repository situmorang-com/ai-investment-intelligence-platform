"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { MetricLabel } from "@/components/MetricLabel";

type Bundle = {
  quote?: { symbol: string; name: string; price: number; changePct: number; fiftyTwoWeekHigh: number; fiftyTwoWeekLow: number };
  fundamentals?: {
    trailingPE: number | null; forwardPE: number | null; returnOnEquity: number | null;
    profitMargin: number | null; dividendYield: number | null; payoutRatio: number | null;
    revenueGrowth: number | null; earningsGrowth: number | null; eps: number | null; marketCap: number | null;
    targetMean: number | null; currentPrice: number | null; recommendation: string | null;
  };
  verdict?: { tier: "healthy" | "watch" | "avoid" | "unknown"; score: number; max: number };
};

const METRICS: Array<{ key: string; label: string; infoId: string; better: "high" | "low"; fmt: (b: Bundle) => { str: string; raw: number | null } }> = [
  { key: "verdict",       label: "Scorecard",       infoId: "scorecard", better: "high", fmt: (b) => ({ str: b.verdict ? `${b.verdict.tier} (${b.verdict.score}/${b.verdict.max})` : "—", raw: b.verdict?.score ?? null }) },
  { key: "pe",            label: "P/E (trailing)",  infoId: "pe",        better: "low",  fmt: (b) => ({ str: b.fundamentals?.trailingPE != null ? b.fundamentals.trailingPE.toFixed(2) : "—", raw: b.fundamentals?.trailingPE ?? null }) },
  { key: "fwd_pe",        label: "Forward P/E",     infoId: "forwardPE", better: "low",  fmt: (b) => ({ str: b.fundamentals?.forwardPE != null ? b.fundamentals.forwardPE.toFixed(2) : "—", raw: b.fundamentals?.forwardPE ?? null }) },
  { key: "roe",           label: "ROE",             infoId: "roe",       better: "high", fmt: (b) => ({ str: b.fundamentals?.returnOnEquity != null ? (b.fundamentals.returnOnEquity * 100).toFixed(1) + "%" : "—", raw: b.fundamentals?.returnOnEquity ?? null }) },
  { key: "margin",        label: "Profit margin",   infoId: "margin",    better: "high", fmt: (b) => ({ str: b.fundamentals?.profitMargin != null ? (b.fundamentals.profitMargin * 100).toFixed(1) + "%" : "—", raw: b.fundamentals?.profitMargin ?? null }) },
  { key: "div",           label: "Dividend yield",  infoId: "div",       better: "high", fmt: (b) => ({ str: b.fundamentals?.dividendYield != null && b.fundamentals.dividendYield > 0 ? (b.fundamentals.dividendYield * 100).toFixed(2) + "%" : "—", raw: b.fundamentals?.dividendYield ?? null }) },
  { key: "payout",        label: "Payout ratio",    infoId: "payout",    better: "low",  fmt: (b) => ({ str: b.fundamentals?.payoutRatio != null ? (b.fundamentals.payoutRatio * 100).toFixed(1) + "%" : "—", raw: b.fundamentals?.payoutRatio ?? null }) },
  { key: "rev_growth",    label: "Revenue growth",  infoId: "revGrowth", better: "high", fmt: (b) => ({ str: b.fundamentals?.revenueGrowth != null ? (b.fundamentals.revenueGrowth * 100).toFixed(1) + "%" : "—", raw: b.fundamentals?.revenueGrowth ?? null }) },
  { key: "earn_growth",   label: "Earnings growth", infoId: "earnGrowth", better: "high", fmt: (b) => ({ str: b.fundamentals?.earningsGrowth != null ? (b.fundamentals.earningsGrowth * 100).toFixed(1) + "%" : "—", raw: b.fundamentals?.earningsGrowth ?? null }) },
  { key: "upside",        label: "Analyst upside",  infoId: "upside",    better: "high", fmt: (b) => {
      if (b.fundamentals?.targetMean && b.fundamentals.currentPrice) {
        const u = ((b.fundamentals.targetMean - b.fundamentals.currentPrice) / b.fundamentals.currentPrice) * 100;
        return { str: `${u >= 0 ? "+" : ""}${u.toFixed(1)}%`, raw: u };
      }
      return { str: "—", raw: null };
    } },
];

function CompareInner() {
  const params = useSearchParams();
  const router = useRouter();
  const a = (params.get("a") ?? "BBCA.JK").toUpperCase();
  const b = (params.get("b") ?? "BBRI.JK").toUpperCase();

  const [bundles, setBundles] = useState<Record<string, Bundle>>({});
  const [inputA, setInputA] = useState(a);
  const [inputB, setInputB] = useState(b);

  useEffect(() => { setInputA(a); setInputB(b); }, [a, b]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const out: Record<string, Bundle> = {};
      for (const sym of [a, b]) {
        try {
          const [qr, fr] = await Promise.all([
            fetch(`/api/quote?ticker=${encodeURIComponent(sym)}`).then((r) => r.json()),
            fetch(`/api/fundamentals?ticker=${encodeURIComponent(sym)}`).then((r) => r.json()),
          ]);
          if (cancelled) return;
          out[sym] = { quote: qr.error ? undefined : qr, fundamentals: fr.fundamentals, verdict: fr.verdict };
        } catch {}
      }
      if (!cancelled) setBundles(out);
    })();
    return () => { cancelled = true; };
  }, [a, b]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    let A = inputA.trim().toUpperCase(); if (!A.includes(".") && A !== "^JKSE") A = `${A}.JK`;
    let B = inputB.trim().toUpperCase(); if (!B.includes(".") && B !== "^JKSE") B = `${B}.JK`;
    router.push(`/compare?a=${encodeURIComponent(A)}&b=${encodeURIComponent(B)}`);
  }

  const A = bundles[a], B = bundles[b];

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-5xl px-6 py-8">
        <Link href="/" className="text-sm text-neutral-400 hover:text-neutral-200">← Home</Link>
        <h1 className="mt-2 text-2xl font-bold">Compare</h1>

        <form onSubmit={submit} className="mt-4 flex flex-wrap gap-2">
          <input value={inputA} onChange={(e) => setInputA(e.target.value)} placeholder="Ticker A" className="rounded border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm" />
          <span className="self-center text-neutral-500">vs</span>
          <input value={inputB} onChange={(e) => setInputB(e.target.value)} placeholder="Ticker B" className="rounded border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm" />
          <button className="rounded bg-emerald-500 px-3 py-1.5 text-sm font-medium text-neutral-950 hover:bg-emerald-400">Compare</button>
        </form>

        <div className="mt-6 grid grid-cols-2 gap-3">
          {[a, b].map((sym) => {
            const x = bundles[sym];
            return (
              <div key={sym} className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-4">
                <div className="font-mono text-emerald-300">{sym}</div>
                <div className="text-sm text-neutral-300">{x?.quote?.name ?? "…"}</div>
                <div className="mt-2 text-2xl font-bold">{x?.quote ? x.quote.price.toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—"}</div>
                <div className={`text-sm ${x?.quote && x.quote.changePct >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  {x?.quote ? `${x.quote.changePct >= 0 ? "+" : ""}${x.quote.changePct.toFixed(2)}%` : "—"}
                </div>
                <Link href={`/stock/${encodeURIComponent(sym)}`} className="mt-2 inline-block text-xs text-emerald-300 hover:underline">Open detail →</Link>
              </div>
            );
          })}
        </div>

        {/* No overflow-x-auto here — it creates a vertical clipping context that hides hover tooltips. */}
        <div className="mt-6 rounded-lg border border-neutral-800">
          <table className="w-full text-sm">
            <thead className="bg-neutral-900 text-neutral-400">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Metric</th>
                <th className="px-3 py-2 text-right font-medium">{a}</th>
                <th className="px-3 py-2 text-right font-medium">{b}</th>
                <th className="px-3 py-2 text-center font-medium">Winner</th>
              </tr>
            </thead>
            <tbody>
              {METRICS.map((m) => {
                const va = A ? m.fmt(A) : { str: "—", raw: null };
                const vb = B ? m.fmt(B) : { str: "—", raw: null };
                let winner: "a" | "b" | null = null;
                if (va.raw != null && vb.raw != null && va.raw !== vb.raw) {
                  if (m.better === "high") winner = va.raw > vb.raw ? "a" : "b";
                  else winner = va.raw < vb.raw ? "a" : "b";
                }
                return (
                  <tr key={m.key} className="border-t border-neutral-800">
                    <td className="px-3 py-2 text-neutral-300 overflow-visible"><MetricLabel id={m.infoId} label={m.label} /></td>
                    <td className={`px-3 py-2 text-right ${winner === "a" ? "text-emerald-300 font-semibold" : ""}`}>{va.str}</td>
                    <td className={`px-3 py-2 text-right ${winner === "b" ? "text-emerald-300 font-semibold" : ""}`}>{vb.str}</td>
                    <td className="px-3 py-2 text-center text-xs text-neutral-400">
                      {winner === "a" ? a.replace(".JK","") : winner === "b" ? b.replace(".JK","") : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-neutral-500">Green = wins by the convention noted (higher is better for ROE/margin/yield/upside; lower for P/E and payout).</p>
      </div>
    </main>
  );
}

export default function ComparePage() {
  return <Suspense fallback={<div className="min-h-screen bg-neutral-950" />}><CompareInner /></Suspense>;
}
