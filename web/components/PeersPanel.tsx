"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { SECTORS } from "@/lib/data";
import { VerdictDot } from "@/components/VerdictBadge";

type Row = {
  symbol: string;
  trailingPE: number | null;
  returnOnEquity: number | null;
  dividendYield: number | null;
  verdict: { tier: "healthy" | "watch" | "avoid" | "unknown"; score: number; max: number };
};

export function PeersPanel({ symbol }: { symbol: string }) {
  const sector = SECTORS.find((s) => (s.tickers as readonly string[]).includes(symbol));
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    if (!sector) return;
    let cancelled = false;
    (async () => {
      const peers = sector.tickers;
      const result: Row[] = [];
      for (const t of peers) {
        try {
          const r = await fetch(`/api/fundamentals?ticker=${encodeURIComponent(t)}`).then((x) => x.json());
          if (cancelled) return;
          if (r.fundamentals && r.verdict) {
            result.push({
              symbol: t,
              trailingPE: r.fundamentals.trailingPE,
              returnOnEquity: r.fundamentals.returnOnEquity,
              dividendYield: r.fundamentals.dividendYield,
              verdict: { tier: r.verdict.tier, score: r.verdict.score, max: r.verdict.max },
            });
            setRows([...result]);
          }
        } catch {}
      }
    })();
    return () => { cancelled = true; };
  }, [sector, symbol]);

  if (!sector) return null;

  return (
    <section id="peers" className="mt-8">
      <h2 className="text-lg font-semibold">Peers — {sector.name}</h2>
      <p className="mt-1 text-xs text-neutral-500">Same-sector comparison. Highlighted row is the current stock.</p>
      <div className="mt-3 overflow-x-auto rounded-lg border border-neutral-800">
        <table className="w-full text-sm">
          <thead className="bg-neutral-900 text-neutral-400">
            <tr>
              <th className="px-3 py-2 text-center">●</th>
              <th className="px-3 py-2 text-left">Ticker</th>
              <th className="px-3 py-2 text-right">Score</th>
              <th className="px-3 py-2 text-right">P/E</th>
              <th className="px-3 py-2 text-right">ROE</th>
              <th className="px-3 py-2 text-right">Div yield</th>
            </tr>
          </thead>
          <tbody>
            {sector.tickers.map((t) => {
              const r = rows.find((x) => x.symbol === t);
              const self = t === symbol;
              return (
                <tr key={t} className={`border-t border-neutral-800 ${self ? "bg-emerald-500/5" : "hover:bg-neutral-900/40"}`}>
                  <td className="px-3 py-2 text-center">{r ? <VerdictDot tier={r.verdict.tier} /> : <span className="text-neutral-700">○</span>}</td>
                  <td className="px-3 py-2 font-mono">
                    <Link href={`/stock/${encodeURIComponent(t)}`} className={`hover:underline ${self ? "text-emerald-200 font-semibold" : "text-emerald-300"}`}>{t}</Link>
                  </td>
                  <td className="px-3 py-2 text-right">{r ? `${r.verdict.score}/${r.verdict.max}` : "…"}</td>
                  <td className="px-3 py-2 text-right">{r?.trailingPE != null ? r.trailingPE.toFixed(1) : "—"}</td>
                  <td className="px-3 py-2 text-right">{r?.returnOnEquity != null ? (r.returnOnEquity * 100).toFixed(1) + "%" : "—"}</td>
                  <td className="px-3 py-2 text-right">{r?.dividendYield != null && r.dividendYield > 0 ? (r.dividendYield * 100).toFixed(2) + "%" : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
