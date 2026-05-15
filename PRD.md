# AI Investment Intelligence Platform — Indonesia (IDX)

## 1. Problem
Indonesian retail investors face a volatile, news-driven market (IHSG) with thin English research coverage, heavy influencer noise, and a small number of liquid blue chips dominating index movement. Existing global tools (Bloomberg, Koyfin, Simply Wall St) under-cover IDX tickers and don't speak to Indonesian context (BEI sessions, JATS halts, IDX30/LQ45 composition, rupiah moves, BI rate, commodity dependency).

## 2. Target user
- Edmund (you): retail / semi-pro investor wanting an AI-assisted dashboard to track IDX positions, scan for value, and avoid behavioral traps.

## 3. Goals
1. One-glance dashboard of IDX composite + watchlist with realtime-ish quotes.
2. AI-friendly front page: every feature and Indonesian-market "trick" listed so an LLM agent can navigate the app without prior context.
3. Lessons-learned panel encoding wisdom from Lo Kheng Hong, value-investing principles, and common IDX retail mistakes.
4. Pluggable data: Yahoo Finance (free, default) → upgradeable to Sectors.app / OHLC.dev for paid realtime.

## 4. Non-goals (v1)
- Order execution / brokerage integration.
- Multi-user auth.
- Backtesting engine.

## 5. Core features
| # | Feature | Description |
|---|---------|-------------|
| F1 | **IHSG pulse** | Realtime ^JKSE quote + intraday sparkline + day change. |
| F2 | **Watchlist** | User-defined tickers (default: BBCA, BBRI, BMRI, TLKM, ASII, UNVR, GOTO, ADRO, ANTM, ICBP). Localstorage persisted. |
| F3 | **Quote detail** | Price, change %, day range, 52w range, volume, market cap, P/E, dividend yield. Intraday + 1Y chart. |
| F4 | **Screener (lite)** | Sort watchlist by P/E, dividend yield, 52w drawdown — surfaces value candidates (Lo Kheng Hong style "Mercy at Avanza price"). |
| F5 | **News feed** | Latest headlines per ticker via Yahoo Finance news endpoint. |
| F6 | **Lessons & tricks panel** | Curated, always-visible cheatsheet of Indonesian-market wisdom. See §7. |
| F7 | **AI Navigation Map** | JSON-LD + visible "What this app can do" section on home page — every feature, route, and trick listed so an AI agent (Claude, browser-use, etc.) can drive the app deterministically. |
| F8 | **Sector heatmap** | Top movers in IDX sectors (banks, consumer, energy, mining, telco). |

## 6. Data sources
| Source | Use | Tier |
|--------|-----|------|
| Yahoo Finance v8 chart (`query1.finance.yahoo.com/v8/finance/chart/BBCA.JK`) | Quotes, intraday, daily history | Free, ~15min delayed |
| Yahoo Finance v7 quote (`/v7/finance/quote`) | Snapshot metadata (market cap, P/E, name) | Free |
| Yahoo Finance news (`/v1/finance/search`) | Headlines | Free |
| Sectors.app | Fundamental Indonesian financials | Optional paid |
| OHLC.dev | True realtime IDX | Optional paid |

All external calls go through Next.js API routes to avoid CORS and to keep keys server-side later.

## 7. Indonesian-market lessons & tricks (encoded in UI + AI nav map)
1. **Value over hype** — buy honest, profitable companies; ignore influencer pumps (Lo Kheng Hong).
2. **Read financial statements** — favor companies with consistent earnings, low debt, good ROE.
3. **"Mercy at Avanza price"** — look for great companies trading at deep discounts to intrinsic value.
4. **Avoid IPO FOMO** — most IDX IPOs underperform after lockup.
5. **Beware of low-float / gorengan stocks** — Bandar-driven pumps in small caps; volume + bid/offer imbalance is a tell.
6. **IHSG is commodity + bank heavy** — coal, nickel, CPO, and big-4 banks dominate. Watch global commodity prices and BI rate.
7. **Rupiah & BI rate matter** — IDR weakening hits foreign-debt-heavy issuers; BI rate hikes pressure rate-sensitive sectors.
8. **Foreign flows move large caps** — net foreign buy/sell on LQ45 names is a sentiment proxy.
9. **Auto-reject thresholds (ARA/ARB)** — IDX has price-step circuit breakers; respect them when sizing.
10. **Dividend culture** — many IDX blue chips pay reliable dividends; yield + payout ratio is a valid filter.
11. **Rebalance annually** — historical IDX studies show yearly rebalance > buy-and-hold for diversified value baskets.
12. **Time horizon ≥ 3 years** — IDX volatility punishes short horizons.

## 8. Architecture
- **Framework:** Next.js 15 (App Router, TypeScript, Tailwind).
- **State:** React hooks + localStorage for watchlist.
- **API:** `/api/quote?ticker=`, `/api/chart?ticker=&range=`, `/api/news?ticker=`.
- **Deploy target:** Vercel (later).

## 9. Routes
- `/` — Home: hero, feature index, lessons panel, AI navigation map.
- `/dashboard` — IHSG pulse + watchlist table + sector mini-heatmap.
- `/stock/[ticker]` — Detail view with chart, fundamentals, news.

## 10. Success criteria for v1
- Loads BBCA.JK realtime quote in <2s.
- Watchlist persists across refresh.
- Front page lists every feature and trick so an AI agent can answer "what can this app do for Indonesian stocks?" without crawling routes.
- Dev server boots clean; `/api/quote?ticker=BBCA.JK` returns valid JSON.
