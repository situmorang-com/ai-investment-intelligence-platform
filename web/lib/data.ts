export const DEFAULT_WATCHLIST = [
  "BBCA.JK",
  "BBRI.JK",
  "BMRI.JK",
  "TLKM.JK",
  "ASII.JK",
  "UNVR.JK",
  "GOTO.JK",
  "ADRO.JK",
  "ANTM.JK",
  "ICBP.JK",
];

export const FEATURES = [
  { id: "F1", name: "IHSG pulse", path: "/dashboard", desc: "Realtime ^JKSE quote with intraday sparkline." },
  { id: "F2", name: "Watchlist", path: "/dashboard", desc: "Persistent watchlist of IDX tickers (.JK suffix)." },
  { id: "F3", name: "Quote detail", path: "/stock/BBCA.JK", desc: "Price, change %, ranges, volume, market cap, P/E, dividend yield, 1Y chart." },
  { id: "F4", name: "Screener (lite)", path: "/dashboard#screener", desc: "Sort watchlist by P/E, dividend yield, drawdown from 52w high." },
  { id: "F5", name: "News feed", path: "/stock/BBCA.JK#news", desc: "Latest Yahoo Finance headlines per ticker." },
  { id: "F6", name: "Lessons panel", path: "/#lessons", desc: "Curated Indonesian-market wisdom & traps." },
  { id: "F7", name: "AI navigation map", path: "/#ai-map", desc: "Machine-readable index of routes, features, tricks for AI agents." },
  { id: "F8", name: "Sector heatmap", path: "/dashboard#sectors", desc: "Top movers across IDX sectors (banks, energy, consumer, telco, mining)." },
  { id: "F9",  name: "Profitability & Lo Kheng Hong scorecard", path: "/stock/BBCA.JK#profitability", desc: "Net income, ROE, P/E, dividend; 4-year revenue+net income bars; 5-check verdict (Healthy/Watch/Avoid)." },
  { id: "F10", name: "Macro strip",      path: "/dashboard#macro",   desc: "USD/IDR, Brent, Gold, Copper, CPO, EIDO ETF — IHSG drivers at a glance." },
  { id: "F11", name: "LQ45 screener",    path: "/screener",          desc: "Run the scorecard across all 45 most-liquid IDX names. Filter by tier, ROE, P/E, dividend." },
  { id: "F12", name: "Portfolio",        path: "/portfolio",         desc: "Track holdings with cost basis, unrealized P&L, position weights. localStorage-backed." },
  { id: "F13", name: "Peer comparison",  path: "/stock/BBCA.JK#peers", desc: "Same-sector peers side-by-side: P/E, ROE, dividend, verdict." },
  { id: "F14", name: "Lessons library",   path: "/lessons", desc: "36 lessons from Buffett, Graham, Munger, Marks, Housel, Kahneman, Lo Kheng Hong + a daily rotation." },
] as const;

export type LessonCategory = "Value" | "Behavioral" | "Risk" | "Macro" | "Indonesia" | "Process";

export type Lesson = {
  id: string;
  title: string;
  body: string;
  category: LessonCategory;
  source: string;  // "Author, Book / context"
};

// Curated 36-lesson library drawn from the recognized investing canon.
// Selection criteria: each author is widely cited, each lesson is non-obvious and durable across cycles.
export const LESSONS: ReadonlyArray<Lesson> = [
  // ─────────── VALUE ───────────
  { id: "V1",  category: "Value", source: "Benjamin Graham, The Intelligent Investor (1949)",
    title: "Margin of safety",
    body: "Buy at a meaningful discount to intrinsic value. The discount, not the forecast, is what protects you when you're wrong." },
  { id: "V2",  category: "Value", source: "Benjamin Graham, The Intelligent Investor",
    title: "Mr. Market is bipolar",
    body: "The market is a moody business partner who quotes a price every day. Use his moods; do not be guided by them." },
  { id: "V3",  category: "Value", source: "Warren Buffett, Berkshire shareholder letters",
    title: "Buy a business, not a ticker",
    body: "Treat every purchase as buying part of a real company. If you wouldn't own the whole thing for 10 years, don't own a slice for 10 minutes." },
  { id: "V4",  category: "Value", source: "Warren Buffett",
    title: "Circle of competence",
    body: "\"Risk comes from not knowing what you're doing.\" Stay inside the boundary of what you can value confidently. Pass on the rest." },
  { id: "V5",  category: "Value", source: "Charlie Munger, Poor Charlie's Almanack",
    title: "Great business at fair price > fair business at great price",
    body: "Quality compounds. A wonderful company bought at a reasonable multiple beats a mediocre one bought cheap, almost every time." },
  { id: "V6",  category: "Value", source: "Philip Fisher, Common Stocks and Uncommon Profits (1958)",
    title: "Scuttlebutt — talk to customers, suppliers, ex-employees",
    body: "Financial statements describe the past. Conversations with people around the business describe the future." },

  // ─────────── BEHAVIORAL ───────────
  { id: "B1",  category: "Behavioral", source: "Daniel Kahneman, Thinking Fast and Slow",
    title: "Losses hurt ~2× more than gains feel good",
    body: "Loss aversion makes you sell winners too early and ride losers too long. Notice the asymmetry before you act." },
  { id: "B2",  category: "Behavioral", source: "Peter Lynch, One Up on Wall Street",
    title: "Know what you own and why",
    body: "If you can't explain the thesis in 2 minutes with a crayon, you don't own it — you're holding it." },
  { id: "B3",  category: "Behavioral", source: "Charlie Munger",
    title: "Invert, always invert",
    body: "Ask how to fail first, then avoid those things. Most investment success is from not making mistakes, not from genius." },
  { id: "B4",  category: "Behavioral", source: "Morgan Housel, The Psychology of Money",
    title: "Wealth is what you don't see",
    body: "Income makes you look rich. Savings rate makes you rich. The portfolio you don't have to liquidate is the one that compounds." },
  { id: "B5",  category: "Behavioral", source: "Morgan Housel, The Psychology of Money",
    title: "Reasonable beats rational",
    body: "A 'sub-optimal' portfolio you can stick with through downturns will outperform an 'optimal' one you abandon at the bottom." },
  { id: "B6",  category: "Behavioral", source: "John Bogle, The Little Book of Common Sense Investing",
    title: "Don't do something — just stand there",
    body: "Activity is the enemy of returns. The investor's chief problem, and even his worst enemy, is likely to be himself." },

  // ─────────── RISK ───────────
  { id: "R1",  category: "Risk", source: "Howard Marks, The Most Important Thing",
    title: "Second-level thinking",
    body: "Level 1: \"This is a great company; buy.\" Level 2: \"It's great — but is it priced as if it were great? What if everyone already knows?\"" },
  { id: "R2",  category: "Risk", source: "Howard Marks, memos",
    title: "Risk = permanent loss of capital, not volatility",
    body: "A 30% drawdown is uncomfortable but recoverable. A 100% loss in a bankrupt company isn't. Focus on the latter." },
  { id: "R3",  category: "Risk", source: "Howard Marks, memos",
    title: "\"You can't predict; you can prepare.\"",
    body: "Markets are forecast-resistant. Position for a range of scenarios — including bad ones — instead of betting on one." },
  { id: "R4",  category: "Risk", source: "Nassim Taleb, Antifragile",
    title: "Build for antifragility",
    body: "Some portfolios merely survive shocks; antifragile ones gain from them. Hold dry powder; avoid hidden leverage." },
  { id: "R5",  category: "Risk", source: "Ed Thorp / Kelly criterion (1956)",
    title: "Position size matters more than picks",
    body: "How much you bet on each idea drives long-run wealth more than which ideas you pick. Never bet enough to ruin you." },
  { id: "R6",  category: "Risk", source: "Harry Markowitz / William Bernstein, The Four Pillars of Investing",
    title: "Diversification is the only free lunch",
    body: "Uncorrelated bets reduce portfolio risk without reducing expected return. Don't have 70% in one sector." },

  // ─────────── MACRO ───────────
  { id: "M1",  category: "Macro", source: "Ray Dalio, Principles for Navigating Big Debt Crises",
    title: "Cash is a position",
    body: "Cash earns ~0% real but is the most liquid optionality you have. Always carry some — for fear, and for opportunity." },
  { id: "M2",  category: "Macro", source: "Ray Dalio, All Weather portfolio framework",
    title: "Four economic regimes",
    body: "Growth and inflation can each be up or down. Different asset classes win in each quadrant — diversify across them." },
  { id: "M3",  category: "Macro", source: "Bank Indonesia FX & macro data",
    title: "Watch DXY before the IHSG opens",
    body: "Strong DXY = capital flight from EM. When DXY breaks higher, foreigners sell LQ45 names first." },
  { id: "M4",  category: "Macro", source: "Bank Indonesia rate policy",
    title: "Rates flip the sector playbook",
    body: "Higher BI rate → banks earn more on NIM (good for BBCA/BBRI/BMRI); property and consumer cyclicals slow (bad)." },
  { id: "M5",  category: "Macro", source: "IDX index composition data",
    title: "IHSG ≈ banks + commodities",
    body: "Big-4 banks plus coal/nickel/CPO drive most index moves. Track CNY (China demand) and Brent/CPO before reading IHSG." },
  { id: "M6",  category: "Macro", source: "Bank Indonesia balance-of-payments reports",
    title: "Foreign flows lead price",
    body: "Net foreign buy/sell on LQ45 is a leading indicator for IDR and IHSG direction. Heavy outflows = expect drawdown." },

  // ─────────── INDONESIA (LKH + IDX-specific) ───────────
  { id: "I1",  category: "Indonesia", source: "Lo Kheng Hong, public interviews",
    title: "Honest management first",
    body: "Before any number, check the integrity of owners, directors, commissioners. Dishonest people don't run honest companies." },
  { id: "I2",  category: "Indonesia", source: "Lo Kheng Hong",
    title: "Read every annual report",
    body: "LKH reads financial statements like newspapers, every morning, for decades. There is no substitute for the actual filings." },
  { id: "I3",  category: "Indonesia", source: "Lo Kheng Hong",
    title: "\"Mercy at Avanza prices\"",
    body: "Wait for great companies (Mercedes-grade) to trade at modest prices (Avanza-grade). It happens — in crises, panics, scandals." },
  { id: "I4",  category: "Indonesia", source: "Indonesian retail-investor folklore (Stockbit, Bibit communities)",
    title: "Beware gorengan stocks",
    body: "Small caps with low free float and sudden volume spikes are often bandar-driven pumps. Bid/offer imbalance is the tell." },
  { id: "I5",  category: "Indonesia", source: "IDX IPO performance studies",
    title: "Avoid IPO FOMO",
    body: "Most IDX IPOs underperform 12 months after lockup expiry. Let the lockup pass; let the dust settle; let earnings prove out." },
  { id: "I6",  category: "Indonesia", source: "IDX trading rules — auto-reject thresholds",
    title: "Respect ARA / ARB limits",
    body: "IDX caps daily price moves (ARA = upper, ARB = lower). Don't chase locked-up stocks — you'll fill at the worst possible level." },

  // ─────────── PROCESS ───────────
  { id: "P1",  category: "Process", source: "Atul Gawande, The Checklist Manifesto / Charlie Munger",
    title: "Run a checklist",
    body: "Surgeons and pilots use checklists. So should you. The 5-check Lo Kheng Hong scorecard in this app is yours." },
  { id: "P2",  category: "Process", source: "Gary Klein / Munger inversion",
    title: "Pre-mortem every thesis",
    body: "Imagine the investment failed badly 3 years from now. Write down the most likely cause. If you can't tolerate it, don't buy." },
  { id: "P3",  category: "Process", source: "Standard analyst practice",
    title: "Write your thesis down",
    body: "An unwritten thesis morphs to fit whatever the price is doing. A written one lets you check whether you were right or just lucky." },
  { id: "P4",  category: "Process", source: "Howard Marks, memo \"It's Not Easy\"",
    title: "If it's not obvious, pass",
    body: "Edge comes from clear conviction, not effort. If you've researched twice and still can't decide, you don't have an edge here." },
  { id: "P5",  category: "Process", source: "IDX value-portfolio backtests (academic studies)",
    title: "Rebalance annually",
    body: "Yearly rebalancing of an IDX value basket has historically outperformed buy-and-hold (Sharpe ratio improvement documented)." },
  { id: "P6",  category: "Process", source: "Jack Bogle, Common Sense on Mutual Funds",
    title: "Hold for 3+ years",
    body: "Indonesian volatility punishes short horizons. Compounding compounds over decades, not quarters. Time in market > timing." },
];

export type MacroCategory = "Equity" | "FX" | "Commodities" | "Crypto";

export const MACRO_INSTRUMENTS: ReadonlyArray<{
  symbol: string;
  label: string;
  note: string;
  category: MacroCategory;
  digits?: number;          // override formatting; default auto-by-magnitude
}> = [
  // Equity benchmarks
  { symbol: "^JKSE",    label: "IHSG",     category: "Equity", note: "Indonesia composite (your home market)." },
  { symbol: "EIDO",     label: "EIDO",     category: "Equity", note: "US-listed Indonesia ETF — foreign sentiment proxy." },

  // FX — the macro core. DXY first; it's the single most-watched number in global macro.
  { symbol: "DX-Y.NYB", label: "DXY",      category: "FX", note: "US Dollar Index. Higher DXY = USD strength = pressure on EM (IDR, BRL, INR)." },
  { symbol: "IDR=X",    label: "USD/IDR",  category: "FX", note: "Rupiah weakening hurts USD-debt issuers; > 16,500 = stress zone." },
  { symbol: "EURUSD=X", label: "EUR/USD",  category: "FX", note: "World's most-traded pair. Euro weakness = global risk-off signal.", digits: 4 },
  { symbol: "JPY=X",    label: "USD/JPY",  category: "FX", note: "Carry trade barometer. JPY strength = risk-off, capital flees EM." },
  { symbol: "CNY=X",    label: "USD/CNY",  category: "FX", note: "Indonesia's #1 trade partner. Weak CNY pressures all ASEAN currencies." },
  { symbol: "SGD=X",    label: "USD/SGD",  category: "FX", note: "Singapore — regional capital hub for ASEAN equity flows.", digits: 4 },
  { symbol: "AUDUSD=X", label: "AUD/USD",  category: "FX", note: "Commodity-currency proxy. AUD weakness = bad for commodity exporters like Indonesia.", digits: 4 },

  // Commodities — IHSG is commodity + bank heavy
  { symbol: "BZ=F",   label: "Brent",    category: "Commodities", note: "Energy issuers (MEDC, AKRA, PGAS, ENRG)." },
  { symbol: "GC=F",   label: "Gold",     category: "Commodities", note: "Gold miners (ANTM, MDKA, BRMS) + safe-haven flag." },
  { symbol: "HG=F",   label: "Copper",   category: "Commodities", note: "Global demand proxy + miners (MDKA, AMMN).", digits: 4 },
  { symbol: "CPO=F",  label: "CPO",      category: "Commodities", note: "Palm oil (AALI, LSIP, SIMP, SSMS)." },

  // Crypto — risk-appetite bellwether
  { symbol: "BTC-USD", label: "BTC",     category: "Crypto", note: "Modern risk-on barometer; correlates with global liquidity." },
] as const;

// LQ45 — top 45 most liquid IDX stocks (the universe most retail investors actually trade).
export const LQ45 = [
  "ACES.JK","ADRO.JK","AKRA.JK","AMMN.JK","AMRT.JK","ANTM.JK","ARTO.JK","ASII.JK",
  "BBCA.JK","BBNI.JK","BBRI.JK","BBTN.JK","BMRI.JK","BRIS.JK","BRPT.JK","BUKA.JK",
  "CPIN.JK","CTRA.JK","ESSA.JK","EXCL.JK","GOTO.JK","HRUM.JK","ICBP.JK","INCO.JK",
  "INDF.JK","INKP.JK","ITMG.JK","JPFA.JK","JSMR.JK","KLBF.JK","MAPI.JK","MBMA.JK",
  "MDKA.JK","MEDC.JK","MTEL.JK","PGAS.JK","PGEO.JK","PTBA.JK","SIDO.JK","SMGR.JK",
  "TLKM.JK","TOWR.JK","UNTR.JK","UNVR.JK","WIKA.JK",
] as const;

export const SECTORS = [
  { name: "Banks", tickers: ["BBCA.JK", "BBRI.JK", "BMRI.JK", "BBNI.JK"] },
  { name: "Consumer", tickers: ["UNVR.JK", "ICBP.JK", "INDF.JK", "MYOR.JK"] },
  { name: "Energy", tickers: ["ADRO.JK", "PTBA.JK", "ITMG.JK", "MEDC.JK"] },
  { name: "Mining/Metals", tickers: ["ANTM.JK", "INCO.JK", "MDKA.JK", "TINS.JK"] },
  { name: "Telco", tickers: ["TLKM.JK", "EXCL.JK", "ISAT.JK"] },
  { name: "Auto/Industry", tickers: ["ASII.JK", "UNTR.JK"] },
] as const;
