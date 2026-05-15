"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

type Q = { symbol: string; name: string; price: number; changePct: number; fiftyTwoWeekHigh: number; drawdown?: number };
type M = { gainers: Q[]; losers: Q[]; valueCandidates: Q[] };

export function MoversPanel() {
  const [m, setM] = useState<M | null>(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("/api/movers").then((r) => r.json());
        if (!cancelled) setM(r);
      } catch {}
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <section id="movers" className="grid gap-3 lg:grid-cols-3">
      <Column title="Top gainers · LQ45" tone="up"   items={m?.gainers ?? []} valueRender={(q) => `${q.changePct >= 0 ? "+" : ""}${q.changePct.toFixed(2)}%`} />
      <Column title="Top losers · LQ45"  tone="down" items={m?.losers ?? []}  valueRender={(q) => `${q.changePct >= 0 ? "+" : ""}${q.changePct.toFixed(2)}%`} />
      <Column title="Value candidates · LQ45 (deepest drawdown)" tone="value" items={m?.valueCandidates ?? []} valueRender={(q) => `${((q.drawdown ?? 0) * 100).toFixed(1)}%`} />
    </section>
  );
}

function Column({ title, tone, items, valueRender }: { title: string; tone: "up" | "down" | "value"; items: Q[]; valueRender: (q: Q) => string }) {
  const color = tone === "up" ? "text-emerald-300" : tone === "down" ? "text-rose-300" : "text-amber-300";
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-4">
      <h3 className="text-sm font-medium text-neutral-300">{title}</h3>
      <ul className="mt-3 space-y-1.5 text-sm">
        {items.length === 0 && <li className="text-xs text-neutral-500">Loading…</li>}
        {items.map((q) => (
          <li key={q.symbol} className="flex items-center justify-between gap-2">
            <Link href={`/stock/${encodeURIComponent(q.symbol)}`} className="truncate font-mono text-emerald-300 hover:underline">
              {q.symbol.replace(".JK", "")}
            </Link>
            <span className="hidden truncate text-xs text-neutral-500 sm:inline">{q.name.slice(0, 22)}</span>
            <span className={`font-medium ${color}`}>{valueRender(q)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
