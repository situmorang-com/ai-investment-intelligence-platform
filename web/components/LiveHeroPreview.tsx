"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkline } from "@/components/Sparkline";

type Quote = { symbol: string; name: string; price: number; changePct: number };

const HERO_SYMBOLS = ["^JKSE", "BBCA.JK", "BBRI.JK", "BMRI.JK", "TLKM.JK", "GOTO.JK"];

export function LiveHeroPreview() {
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [ihsgPts, setIhsgPts] = useState<number[]>([]);
  const [usdIdr, setUsdIdr] = useState<Quote | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [qr, cr, usd] = await Promise.all([
          fetch(`/api/quotes?tickers=${encodeURIComponent(HERO_SYMBOLS.join(","))}`).then((r) => r.json()),
          fetch(`/api/chart?ticker=%5EJKSE&range=1d&interval=5m`).then((r) => r.json()),
          fetch(`/api/quote?ticker=IDR%3DX`).then((r) => r.json()),
        ]);
        if (cancelled) return;
        const m: Record<string, Quote> = {};
        for (const q of qr.quotes ?? []) if (!q.error) m[q.symbol] = q;
        setQuotes(m);
        setIhsgPts(((cr.closes ?? []) as (number | null)[]).filter((n): n is number => typeof n === "number"));
        if (!usd.error) setUsdIdr(usd);
      } catch {}
    })();
    return () => { cancelled = true; };
  }, []);

  const ihsg = quotes["^JKSE"];
  const up = (ihsg?.changePct ?? 0) >= 0;

  return (
    <div className="relative rounded-2xl border border-neutral-800 bg-neutral-900/40 p-5 shadow-2xl shadow-emerald-500/5">
      <div className="flex items-center justify-between text-xs text-neutral-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          Live preview
        </span>
        <Link href="/dashboard" className="text-emerald-300 hover:underline">Open →</Link>
      </div>

      {/* IHSG block */}
      <div className="mt-3 rounded-xl border border-neutral-800 bg-neutral-950/60 p-4">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-xs uppercase tracking-widest text-neutral-500">IHSG</div>
            <div className="mt-1 text-3xl font-bold">
              {ihsg ? ihsg.price.toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—"}
            </div>
            <div className={`mt-0.5 text-sm ${up ? "text-emerald-400" : "text-rose-400"}`}>
              {ihsg ? `${up ? "+" : ""}${ihsg.changePct.toFixed(2)}%` : "—"}
            </div>
          </div>
          <Sparkline points={ihsgPts} width={160} height={48} up={up} />
        </div>
      </div>

      {/* Watchlist preview */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {HERO_SYMBOLS.slice(1).map((sym) => {
          const q = quotes[sym];
          const u = (q?.changePct ?? 0) >= 0;
          return (
            <Link key={sym} href={`/stock/${encodeURIComponent(sym)}`}
                  className="rounded-lg border border-neutral-800 bg-neutral-950/40 p-2 hover:border-emerald-500/40">
              <div className="font-mono text-xs text-emerald-300">{sym.replace(".JK", "")}</div>
              <div className="mt-0.5 text-sm font-semibold">{q ? q.price.toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—"}</div>
              <div className={`text-xs ${q ? (u ? "text-emerald-400" : "text-rose-400") : "text-neutral-500"}`}>
                {q ? `${u ? "+" : ""}${q.changePct.toFixed(2)}%` : "—"}
              </div>
            </Link>
          );
        })}
      </div>

      {usdIdr && (
        <div className="mt-3 flex items-center justify-between border-t border-neutral-800/60 pt-3 text-xs">
          <span className="text-neutral-500">USD/IDR</span>
          <span className="text-neutral-200">{usdIdr.price.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
          <span className={usdIdr.changePct >= 0 ? "text-emerald-400" : "text-rose-400"}>
            {usdIdr.changePct >= 0 ? "+" : ""}{usdIdr.changePct.toFixed(2)}%
          </span>
        </div>
      )}
    </div>
  );
}
