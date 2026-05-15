import Link from "next/link";
import { FEATURES, LESSONS } from "@/lib/data";
import { LiveHeroPreview } from "@/components/LiveHeroPreview";

export default function Home() {
  // JSON-LD navigation map for AI agents — kept compact on the marketing page.
  const aiMap = {
    app: "AI Investment Intelligence Platform — Indonesia (IDX)",
    routes: [
      { path: "/dashboard", purpose: "Daily dashboard: macro, IHSG, watchlist with health verdicts, top movers." },
      { path: "/screener",  purpose: "LQ45 screener with Lo Kheng Hong scorecard." },
      { path: "/portfolio", purpose: "Local portfolio with cost basis and P&L." },
      { path: "/compare",   purpose: "Side-by-side comparison of two IDX tickers." },
      { path: "/stock/[ticker]", purpose: "Per-ticker detail. Use .JK suffix. IHSG composite = ^JKSE." },
      { path: "/about",     purpose: "Full feature index, lessons panel, AI navigation map." },
    ],
    tickerConvention: "Append .JK to IDX tickers (e.g., BBCA -> BBCA.JK).",
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-neutral-950 via-neutral-950 to-emerald-950/10 text-neutral-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aiMap) }} />

      {/* Top nav */}
      <nav className="sticky top-0 z-30 border-b border-neutral-900/70 bg-neutral-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="inline-block h-6 w-6 rounded bg-gradient-to-br from-emerald-400 to-sky-400" />
            <span>IDX Intelligence</span>
          </Link>
          <div className="hidden gap-5 text-sm text-neutral-400 sm:flex">
            <Link href="/dashboard" className="hover:text-neutral-100">Dashboard</Link>
            <Link href="/screener"  className="hover:text-neutral-100">Screener</Link>
            <Link href="/portfolio" className="hover:text-neutral-100">Portfolio</Link>
            <Link href="/compare"   className="hover:text-neutral-100">Compare</Link>
            <Link href="/about"     className="hover:text-neutral-100">About</Link>
          </div>
          <Link href="/dashboard" className="rounded bg-emerald-500 px-3 py-1.5 text-sm font-medium text-neutral-950 hover:bg-emerald-400">
            Open app →
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-6 pt-16 pb-12 sm:pt-24 sm:pb-16">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                Live Yahoo Finance · Free · IDX-native
              </div>
              <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                The clear-headed way to invest in <span className="bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent">Indonesian stocks</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg text-neutral-300">
                Live IHSG, LQ45 screener, Lo Kheng Hong–style scorecard, portfolio P&L, Indonesian news, analyst targets, peer comparison — all in one calm dashboard. No subscription, no ads.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/dashboard" className="rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-emerald-400">
                  Open dashboard →
                </Link>
                <Link href="/screener" className="rounded-md border border-neutral-700 px-5 py-2.5 text-sm font-medium hover:bg-neutral-900">
                  Browse LQ45 screener
                </Link>
              </div>

              {/* Trust strip */}
              <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-3 text-xs text-neutral-400 sm:grid-cols-4">
                <Trust label="Live data"   value="Yahoo Finance" />
                <Trust label="Universe"    value="45 LQ45 names" />
                <Trust label="News"        value="Google News (ID)" />
                <Trust label="Scorecard"   value="5-check rulebook" />
              </div>
            </div>

            {/* Live hero preview */}
            <LiveHeroPreview />
          </div>
        </div>
      </section>

      {/* FEATURES (visual cards) */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">Everything you need to decide</h2>
          <p className="mt-3 text-neutral-400">Stop juggling 8 tabs. One place for price, profit, peers, news, and rules-of-thumb.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { title: "Live IHSG & macro", body: "Realtime IHSG, USD/IDR, Brent, Gold, Copper, CPO — the actual drivers of the index." },
            { title: "LQ45 screener",     body: "Sliders for max P/E, min ROE, min dividend, min drawdown. Surface value candidates in seconds." },
            { title: "Lo Kheng Hong scorecard", body: "Profitable, consistent, ROE ≥ 15%, P/E < 25, pays dividend. Healthy / Watch / Avoid at a glance." },
            { title: "Peer comparison",   body: "Side-by-side sector peers. Is BBCA's premium over BMRI justified by ROE?" },
            { title: "Analyst targets",   body: "Consensus price targets and ratings from 20+ analysts per blue chip." },
            { title: "Insider holdings",  body: "Insider and institutional ownership. Skin-in-the-game check." },
            { title: "Indonesian news",   body: "Headlines from Kontan, Bisnis, IDN Financials, KabarBursa — in Bahasa." },
            { title: "Earnings & ex-div", body: "Calendar for the next earnings date and ex-dividend date per ticker." },
            { title: "Portfolio P&L",     body: "Track cost basis, weights, unrealized P&L. Stays in your browser, never uploaded." },
          ].map((c) => (
            <div key={c.title} className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5 hover:border-emerald-500/40">
              <div className="font-semibold">{c.title}</div>
              <div className="mt-2 text-sm text-neutral-400">{c.body}</div>
            </div>
          ))}
        </div>
        <div className="mt-6 text-center text-xs text-neutral-500">
          Full feature index ({FEATURES.length}) + AI navigation map → <Link href="/about" className="text-emerald-300 hover:underline">/about</Link>
        </div>
      </section>

      {/* SHOWCASE — 2 visual panels: scorecard + screener */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-6 lg:grid-cols-2">
          <ShowcasePanel
            kicker="Profitability"
            title="The 5-check verdict, every time"
            body="Borrowed from Lo Kheng Hong's value-investing rulebook. Distills 4 years of financials into one verdict pill — Healthy, Watch, or Avoid."
            href="/stock/BBCA.JK#profitability"
            mock={<ScorecardMock />}
          />
          <ShowcasePanel
            kicker="Screener"
            title="Find the cheap healthy ones"
            body="Pull the ROE slider to 15%, the P/E slider to 15, and watch the LQ45 collapse to the names that actually deserve your money."
            href="/screener"
            mock={<ScreenerMock />}
          />
        </div>
      </section>

      {/* LESSONS — preview */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 via-neutral-950 to-neutral-950 p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold">A library of investing lessons</h2>
              <p className="mt-1 text-sm text-neutral-400">Curated from Buffett, Graham, Munger, Marks, Lynch, Housel, Kahneman, Dalio, Taleb, Bogle, Lo Kheng Hong — categorized, sourced, with a daily rotation.</p>
            </div>
            <Link href="/lessons" className="text-sm text-emerald-300 hover:underline">Open library ({LESSONS.length}) →</Link>
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {LESSONS.slice(0, 6).map((l) => (
              <li key={l.id} className="rounded-lg border border-neutral-800 bg-neutral-900/60 p-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono text-neutral-500">{l.id}</span>
                  <span className="rounded-full border border-neutral-800 px-1.5 py-0.5 text-[10px] uppercase tracking-widest text-amber-300">{l.category}</span>
                </div>
                <div className="mt-1.5 text-sm font-medium">{l.title}</div>
                <div className="mt-1 text-xs text-neutral-400">{l.body}</div>
                <div className="mt-1.5 text-[10px] text-neutral-500">— {l.source}</div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-6 py-20 text-center">
        <h2 className="text-3xl font-bold sm:text-4xl">Ready to invest with a clearer head?</h2>
        <p className="mx-auto mt-3 max-w-xl text-neutral-400">No signup. No payment. Open the dashboard and your watchlist is one click away.</p>
        <div className="mt-7 flex justify-center gap-3">
          <Link href="/dashboard" className="rounded-md bg-emerald-500 px-6 py-3 font-semibold text-neutral-950 hover:bg-emerald-400">Open dashboard →</Link>
          <Link href="/about"     className="rounded-md border border-neutral-700 px-6 py-3 font-medium hover:bg-neutral-900">How it works</Link>
        </div>
      </section>

      <footer className="border-t border-neutral-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-6 text-xs text-neutral-500">
          <div>Data via Yahoo Finance & Google News (free, ~15 min delayed). Not financial advice.</div>
          <div className="flex gap-4">
            <Link href="/about" className="hover:text-neutral-300">About</Link>
            <Link href="/about#ai-map" className="hover:text-neutral-300">AI nav map</Link>
            <a href="https://openbb.co/" target="_blank" rel="noreferrer" className="hover:text-neutral-300">Powered by free data</a>
          </div>
        </div>
      </footer>
    </main>
  );
}

function Trust({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-neutral-500">{label}</div>
      <div className="mt-0.5 font-medium text-neutral-200">{value}</div>
    </div>
  );
}

function ShowcasePanel({ kicker, title, body, href, mock }: { kicker: string; title: string; body: string; href: string; mock: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6">
      <div className="text-xs uppercase tracking-widest text-emerald-300">{kicker}</div>
      <h3 className="mt-2 text-2xl font-bold">{title}</h3>
      <p className="mt-2 text-sm text-neutral-400">{body}</p>
      <div className="mt-5">{mock}</div>
      <Link href={href} className="mt-5 inline-block text-sm text-emerald-300 hover:underline">Try it →</Link>
    </div>
  );
}

function ScorecardMock() {
  const checks = [
    { l: "Profitable last year",     ok: true,  d: "Net income 57.5T IDR in 2025" },
    { l: "Consistently profitable",  ok: true,  d: "4/4 years" },
    { l: "ROE ≥ 15%",                ok: true,  d: "ROE 23.0%" },
    { l: "P/E < 25",                 ok: true,  d: "P/E 13.1" },
    { l: "Pays dividend",            ok: true,  d: "Yield 5.46%" },
  ];
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-950/60 p-4">
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs text-emerald-300">BBCA.JK</span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Healthy <span className="opacity-70">5/5</span>
        </span>
      </div>
      <ul className="mt-3 space-y-1.5 text-xs">
        {checks.map((c) => (
          <li key={c.l} className="flex items-start gap-2">
            <span className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${c.ok ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"}`}>{c.ok ? "✓" : "✗"}</span>
            <span className="flex-1 text-neutral-300">{c.l}</span>
            <span className="text-neutral-500">{c.d}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ScreenerMock() {
  const rows = [
    { t: "BMRI.JK", pe: 7.0,  roe: 21.0, div: 11.22, score: "5/5", tier: "ok" },
    { t: "BBRI.JK", pe: 8.3,  roe: 18.1, div: 13.06, score: "5/5", tier: "ok" },
    { t: "BBCA.JK", pe: 13.1, roe: 23.0, div: 5.46,  score: "5/5", tier: "ok" },
    { t: "PTBA.JK", pe: 5.4,  roe: 19.0, div: 11.5,  score: "4/5", tier: "ok" },
    { t: "GOTO.JK", pe: 0,    roe: -82,  div: 0,     score: "0/5", tier: "bad" },
  ];
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-950/60 p-4">
      <div className="flex items-center justify-between text-xs">
        <span className="text-neutral-400">Min ROE ≥ 15% · Max P/E ≤ 15 · Min div ≥ 3%</span>
        <span className="text-emerald-300">4 / 45 pass</span>
      </div>
      <table className="mt-3 w-full text-xs">
        <thead className="text-neutral-500">
          <tr>
            <th className="py-1 text-left font-normal">Ticker</th>
            <th className="text-right font-normal">P/E</th>
            <th className="text-right font-normal">ROE</th>
            <th className="text-right font-normal">Div</th>
            <th className="text-right font-normal">Score</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.t} className="border-t border-neutral-800/60">
              <td className="py-1.5 font-mono text-emerald-300">{r.t}</td>
              <td className="text-right">{r.pe.toFixed(1)}</td>
              <td className="text-right">{r.roe.toFixed(1)}%</td>
              <td className="text-right">{r.div.toFixed(2)}%</td>
              <td className={`text-right ${r.tier === "bad" ? "text-rose-300" : "text-emerald-300"}`}>{r.score}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
