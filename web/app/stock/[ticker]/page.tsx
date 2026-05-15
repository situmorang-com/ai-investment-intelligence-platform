import Link from "next/link";
import { getQuote, getChart, getFundamentals, getIndoNews } from "@/lib/yahoo";
import { scoreCompany, formatIDR, formatPct } from "@/lib/scoring";
import { Sparkline } from "@/components/Sparkline";
import { VerdictBadge } from "@/components/VerdictBadge";
import { Scorecard } from "@/components/Scorecard";
import { IncomeChart } from "@/components/IncomeChart";
import { PeersPanel } from "@/components/PeersPanel";
import { AnalystCard, OwnershipCard, CalendarCard } from "@/components/AnalystCard";
import { MetricLabel } from "@/components/MetricLabel";

export const dynamic = "force-dynamic";

function fmt(n: number, d = 2) {
  if (!isFinite(n)) return "—";
  return n.toLocaleString("en-US", { maximumFractionDigits: d });
}

export default async function StockPage({ params }: { params: Promise<{ ticker: string }> }) {
  const { ticker } = await params;
  const symbol = decodeURIComponent(ticker);

  let quote, intraday, yearly, news;
  try {
    [quote, intraday, yearly, news] = await Promise.all([
      getQuote(symbol),
      getChart(symbol, "1d", "5m"),
      getChart(symbol, "1y", "1d"),
      getIndoNews(symbol, 8),
    ]);
  } catch (e) {
    return (
      <main className="min-h-screen bg-neutral-950 p-8 text-neutral-100">
        <Link href="/dashboard" className="text-sm text-neutral-400 hover:text-neutral-200">← Dashboard</Link>
        <p className="mt-4 text-rose-400">Failed to load {symbol}: {(e as Error).message}</p>
      </main>
    );
  }

  const intradayPts = (intraday.closes as (number | null)[]).filter((n): n is number => typeof n === "number");
  const yearlyPts = (yearly.closes as (number | null)[]).filter((n): n is number => typeof n === "number");
  const up = quote.changePct >= 0;

  // Fundamentals are optional — if Yahoo throttles or symbol has no data, page still renders.
  const fundamentals = await getFundamentals(symbol).catch(() => null);
  const verdict = fundamentals ? scoreCompany(fundamentals) : null;

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-5xl px-6 py-8">
        <Link href="/dashboard" className="text-sm text-neutral-400 hover:text-neutral-200">← Dashboard</Link>

        <header className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-sm text-emerald-400">{quote.symbol}</div>
            <h1 className="text-2xl font-bold">{quote.name}</h1>
            {verdict && <div className="mt-2"><VerdictBadge verdict={verdict} size="lg" /></div>}
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{fmt(quote.price, 2)} <span className="text-sm font-normal text-neutral-400">{quote.currency}</span></div>
            <div className={`text-sm ${up ? "text-emerald-400" : "text-rose-400"}`}>
              {up ? "+" : ""}{fmt(quote.change, 2)} ({quote.changePct.toFixed(2)}%)
            </div>
          </div>
        </header>

        {fundamentals && verdict && (
          <section id="profitability" className="mt-8">
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-semibold">Profitability</h2>
              <span className="text-xs text-neutral-500">Lo Kheng Hong: honest + profitable, then deep value.</span>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Tile label="Market cap" value={formatIDR(fundamentals.marketCap)} />
              <Tile infoId="pe" label="P/E (trailing)" value={fundamentals.trailingPE != null ? fundamentals.trailingPE.toFixed(2) : "—"}
                    tone={fundamentals.trailingPE != null ? (fundamentals.trailingPE > 0 && fundamentals.trailingPE < 25 ? "good" : "warn") : undefined} />
              <Tile infoId="forwardPE" label="Forward P/E" value={fundamentals.forwardPE != null ? fundamentals.forwardPE.toFixed(2) : "—"} />
              <Tile infoId="roe" label="ROE" value={formatPct(fundamentals.returnOnEquity)}
                    tone={fundamentals.returnOnEquity != null ? (fundamentals.returnOnEquity >= 0.15 ? "good" : fundamentals.returnOnEquity >= 0.08 ? "warn" : "bad") : undefined} />
              <Tile infoId="margin" label="Profit margin" value={formatPct(fundamentals.profitMargin)}
                    tone={fundamentals.profitMargin != null ? (fundamentals.profitMargin >= 0.1 ? "good" : fundamentals.profitMargin > 0 ? "warn" : "bad") : undefined} />
              <Tile infoId="div" label="Dividend yield" value={formatPct(fundamentals.dividendYield, 2)} sub={fundamentals.payoutRatio != null ? `Payout ${formatPct(fundamentals.payoutRatio)}` : undefined}
                    tone={fundamentals.dividendYield != null && fundamentals.dividendYield > 0 ? "good" : undefined} />
              <Tile label="EPS (trailing)" value={fundamentals.eps != null ? fundamentals.eps.toFixed(2) : "—"} />
              <Tile infoId="revGrowth" label="Revenue growth (YoY)" value={formatPct(fundamentals.revenueGrowth)}
                    tone={fundamentals.revenueGrowth != null ? (fundamentals.revenueGrowth > 0 ? "good" : "bad") : undefined} />
              <Tile infoId="earnGrowth" label="Earnings growth (YoY)" value={formatPct(fundamentals.earningsGrowth)}
                    tone={fundamentals.earningsGrowth != null ? (fundamentals.earningsGrowth > 0 ? "good" : "bad") : undefined} />
            </div>

            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              <Scorecard verdict={verdict} />
              <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-4">
                <h3 className="text-sm font-medium text-neutral-300">Revenue & net income</h3>
                <p className="text-xs text-neutral-500">Last {fundamentals.income.length} reported fiscal years.</p>
                <div className="mt-3"><IncomeChart rows={fundamentals.income} /></div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 lg:grid-cols-3">
              <AnalystCard f={fundamentals} />
              <OwnershipCard f={fundamentals} />
              <CalendarCard f={fundamentals} />
            </div>
          </section>
        )}

        <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Card label="Day range" value={`${fmt(quote.dayLow, 2)} – ${fmt(quote.dayHigh, 2)}`} />
          <Card label="52w range" value={`${fmt(quote.fiftyTwoWeekLow, 2)} – ${fmt(quote.fiftyTwoWeekHigh, 2)}`} />
          <Card label="Volume" value={fmt(quote.volume)} />
          <Card label="Drawdown from 52w high" value={`${(((quote.price - quote.fiftyTwoWeekHigh) / (quote.fiftyTwoWeekHigh || 1)) * 100).toFixed(1)}%`} />
        </section>

        <section className="mt-8 rounded-lg border border-neutral-800 bg-neutral-900/50 p-4">
          <h2 className="text-sm font-medium text-neutral-300">Intraday (5m)</h2>
          <div className="mt-2"><Sparkline points={intradayPts} width={900} height={120} up={up} /></div>
        </section>

        <section className="mt-4 rounded-lg border border-neutral-800 bg-neutral-900/50 p-4">
          <h2 className="text-sm font-medium text-neutral-300">1 year (daily)</h2>
          <div className="mt-2"><Sparkline points={yearlyPts} width={900} height={160} up={yearlyPts[yearlyPts.length - 1] >= yearlyPts[0]} /></div>
        </section>

        <PeersPanel symbol={symbol} />

        <section id="news" className="mt-8">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-semibold">Berita terbaru</h2>
            <span className="text-xs text-neutral-500">via Google News · ID</span>
          </div>
          {news.length === 0 ? (
            <p className="mt-2 text-sm text-neutral-500">Belum ada berita.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {news.map((n: { link: string; title: string; publisher: string; time: number }) => (
                <li key={n.link} className="rounded border border-neutral-800 bg-neutral-900/50 p-3">
                  <a href={n.link} target="_blank" rel="noreferrer" className="font-medium hover:text-emerald-300">{n.title}</a>
                  <div className="mt-1 text-xs text-neutral-500">{n.publisher} · {n.time ? new Date(n.time * 1000).toLocaleString() : "—"}</div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-3">
      <div className="text-xs text-neutral-500">{label}</div>
      <div className="mt-1 text-sm font-medium">{value}</div>
    </div>
  );
}

function Tile({ label, value, sub, tone, infoId }: { label: string; value: string; sub?: string; tone?: "good" | "warn" | "bad"; infoId?: string }) {
  const color = tone === "good" ? "text-emerald-300" : tone === "warn" ? "text-amber-300" : tone === "bad" ? "text-rose-300" : "text-neutral-100";
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-3">
      <div className="text-xs text-neutral-500">
        {infoId ? <MetricLabel id={infoId} label={label} /> : label}
      </div>
      <div className={`mt-1 text-lg font-semibold ${color}`}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-neutral-500">{sub}</div>}
    </div>
  );
}
