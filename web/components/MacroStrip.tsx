"use client";
import { useEffect, useMemo, useState } from "react";
import { MACRO_INSTRUMENTS, type MacroCategory } from "@/lib/data";

type Quote = { symbol: string; price: number; changePct: number; currency: string };

function autoDigits(price: number, override?: number): number {
  if (override != null) return override;
  if (price >= 1000) return 0;
  if (price >= 10)   return 2;
  return 4;
}

function fmt(price: number, override?: number) {
  return price.toLocaleString("en-US", { maximumFractionDigits: autoDigits(price, override), minimumFractionDigits: autoDigits(price, override) });
}

export function MacroStrip() {
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const tickers = MACRO_INSTRUMENTS.map((m) => m.symbol).join(",");
      try {
        const r = await fetch(`/api/quotes?tickers=${encodeURIComponent(tickers)}`).then((r) => r.json());
        if (cancelled) return;
        const map: Record<string, Quote> = {};
        for (const q of r.quotes ?? []) if (!q.error) map[q.symbol] = q;
        setQuotes(map);
      } catch {}
    }
    load();
    const t = setInterval(load, 5 * 60 * 1000);
    return () => { cancelled = true; clearInterval(t); };
  }, []);

  const groups = useMemo(() => {
    const order: MacroCategory[] = ["Equity", "FX", "Commodities", "Crypto"];
    return order.map((cat) => ({ cat, items: MACRO_INSTRUMENTS.filter((m) => m.category === cat) }));
  }, []);

  return (
    <section id="macro" className="rounded-lg border border-neutral-800 bg-neutral-900/50">
      <div className="flex items-center justify-between border-b border-neutral-800 px-4 py-2">
        <h3 className="text-xs font-medium uppercase tracking-widest text-neutral-400">Macro overview · world & IHSG drivers</h3>
        <span className="hidden text-xs text-neutral-500 sm:inline">Hover any tile for context.</span>
      </div>

      <div className="divide-y divide-neutral-800">
        {groups.map((g) => (
          <div key={g.cat} className="px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-[10px] uppercase tracking-widest text-neutral-500">{g.cat}</span>
              <div className="flex flex-1 flex-wrap gap-x-5 gap-y-2">
                {g.items.map((m) => {
                  const q = quotes[m.symbol];
                  const up = q ? q.changePct >= 0 : false;
                  return (
                    <div key={m.symbol} className="min-w-[88px]" title={m.note}>
                      <div className="text-[11px] text-neutral-500">{m.label}</div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-semibold text-neutral-100 tabular-nums">
                          {q ? fmt(q.price, m.digits) : "—"}
                        </span>
                        <span className={`text-xs tabular-nums ${q ? (up ? "text-emerald-400" : "text-rose-400") : "text-neutral-600"}`}>
                          {q ? `${up ? "+" : ""}${q.changePct.toFixed(2)}%` : "—"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
