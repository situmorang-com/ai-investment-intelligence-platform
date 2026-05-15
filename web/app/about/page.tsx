import Link from "next/link";
import { FEATURES, LESSONS, DEFAULT_WATCHLIST } from "@/lib/data";

export default function Home() {
  const aiMap = {
    app: "AI Investment Intelligence Platform — Indonesia (IDX)",
    routes: [
      { path: "/", purpose: "Home: features index, lessons panel, AI navigation map." },
      { path: "/dashboard", purpose: "Macro drivers strip, IHSG pulse, watchlist with health verdicts, sector heatmap." },
      { path: "/screener", purpose: "LQ45 screener — apply the Lo Kheng Hong scorecard across 45 most-liquid IDX names. Filter by tier, P/E, ROE, dividend, drawdown." },
      { path: "/portfolio", purpose: "localStorage-backed positions with cost basis, unrealized P&L, weights." },
      { path: "/stock/[ticker]", purpose: "Per-ticker detail: price, charts, fundamentals, scorecard, peers, news. Use .JK suffix." },
      { path: "/api/quote?ticker=BBCA.JK", purpose: "JSON quote." },
      { path: "/api/quotes?tickers=BBCA.JK,BBRI.JK", purpose: "Batch quotes (also used for macro tickers like IDR=X, BZ=F)." },
      { path: "/api/chart?ticker=BBCA.JK&range=1d&interval=5m", purpose: "OHLC chart series." },
      { path: "/api/news?ticker=BBCA.JK", purpose: "Latest headlines." },
      { path: "/api/fundamentals?ticker=BBCA.JK", purpose: "Profitability + Lo Kheng Hong verdict + 4-year income statement." },
      { path: "/api/fundamentals?tickers=BBCA.JK,BBRI.JK", purpose: "Batch verdicts (powers dashboard/screener health column)." },
    ],
    features: FEATURES,
    lessons: LESSONS,
    defaultWatchlist: DEFAULT_WATCHLIST,
    tickerConvention: "Append .JK to IDX tickers (e.g., BBCA -> BBCA.JK). IHSG composite = ^JKSE.",
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aiMap) }} />

      <section className="border-b border-neutral-800">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="text-sm uppercase tracking-widest text-emerald-400">IDX · IHSG · Value investing</p>
          <h1 className="mt-3 text-4xl font-bold sm:text-5xl">AI Investment Intelligence — Indonesia</h1>
          <p className="mt-4 max-w-2xl text-neutral-300">
            A focused dashboard for the Indonesian stock market: realtime quotes, watchlist, lessons from local value investors,
            and an AI-friendly site map so language models can navigate the app deterministically.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/dashboard" className="rounded bg-emerald-500 px-4 py-2 font-medium text-neutral-950 hover:bg-emerald-400">Open dashboard →</Link>
            <Link href="/screener" className="rounded border border-neutral-700 px-4 py-2 hover:bg-neutral-900">LQ45 screener</Link>
            <Link href="/portfolio" className="rounded border border-neutral-700 px-4 py-2 hover:bg-neutral-900">Portfolio</Link>
            <Link href="/stock/BBCA.JK" className="rounded border border-neutral-700 px-4 py-2 hover:bg-neutral-900">BBCA detail</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-xl font-semibold">What this app can do</h2>
        <p className="mt-1 text-sm text-neutral-400">Every feature is listed below — visible to humans and discoverable for AI agents via the inline JSON-LD map.</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Link key={f.id} href={f.path} className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-4 hover:border-emerald-500/50">
              <div className="text-xs text-emerald-400">{f.id}</div>
              <div className="mt-1 font-medium">{f.name}</div>
              <div className="mt-1 text-sm text-neutral-400">{f.desc}</div>
            </Link>
          ))}
        </div>
      </section>

      <section id="lessons" className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold">Lessons library</h2>
            <p className="mt-1 text-sm text-neutral-400">{LESSONS.length} curated lessons across 6 categories — Value, Behavioral, Risk, Macro, Indonesia, Process. Sourced from Buffett, Graham, Munger, Marks, Lynch, Housel, Kahneman, Dalio, Taleb, Bogle, Lo Kheng Hong.</p>
          </div>
          <Link href="/lessons" className="rounded bg-emerald-500 px-3 py-1.5 text-sm font-medium text-neutral-950 hover:bg-emerald-400">Open library →</Link>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LESSONS.slice(0, 9).map((l) => (
            <div key={l.id} className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-4">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-neutral-500">{l.id}</span>
                <span className="rounded-full border border-neutral-800 px-1.5 py-0.5 text-[10px] uppercase tracking-widest text-amber-300">{l.category}</span>
              </div>
              <div className="mt-1.5 font-medium">{l.title}</div>
              <div className="mt-1 text-sm text-neutral-400">{l.body}</div>
              <div className="mt-2 text-xs text-neutral-500">— {l.source}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-neutral-500">Showing 9 of {LESSONS.length}. Open the full library for category filter, search, and read-tracking.</p>
      </section>

      <section id="ai-map" className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-xl font-semibold">AI navigation map</h2>
        <p className="mt-1 text-sm text-neutral-400">Machine-readable index of every route. AI agents should read the JSON-LD at the top of this page or the table below.</p>
        <div className="mt-6 overflow-x-auto rounded-lg border border-neutral-800">
          <table className="w-full text-sm">
            <thead className="bg-neutral-900 text-neutral-400">
              <tr><th className="px-4 py-2 text-left font-medium">Route</th><th className="px-4 py-2 text-left font-medium">Purpose</th></tr>
            </thead>
            <tbody>
              {aiMap.routes.map((r) => (
                <tr key={r.path} className="border-t border-neutral-800">
                  <td className="px-4 py-2 font-mono text-emerald-300">{r.path}</td>
                  <td className="px-4 py-2 text-neutral-300">{r.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-neutral-500">
          Ticker convention: append <span className="font-mono text-neutral-300">.JK</span> to IDX symbols (e.g.,
          <span className="font-mono text-neutral-300"> BBCA → BBCA.JK</span>). IHSG composite = <span className="font-mono text-neutral-300">^JKSE</span>.
        </p>
      </section>

      <footer className="border-t border-neutral-800">
        <div className="mx-auto max-w-6xl px-6 py-6 text-xs text-neutral-500">Data via Yahoo Finance (free, ~15 min delayed for IDX). Not financial advice.</div>
      </footer>
    </main>
  );
}
