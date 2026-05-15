# AI Investment Intelligence Platform — Indonesia (IDX)

Focused dashboard for the Indonesian stock market. Realtime quotes via Yahoo Finance, watchlist, sector heatmap, per-ticker detail with charts and news, and a curated lessons panel + machine-readable AI navigation map.

See [PRD.md](./PRD.md) for the full product spec.

## Stack

- Next.js 16 (App Router, TypeScript, Tailwind, Turbopack)
- Yahoo Finance v8/v1 endpoints, proxied through server-side API routes
- localStorage-persisted watchlist

## Run

```bash
cd web
npm install        # already done if you scaffolded
npm run dev        # http://localhost:3000  (use PORT=3939 to match these notes)
```

## Routes

| Route | Purpose |
|-------|---------|
| `/` | Home: features index, lessons panel, AI navigation map (JSON-LD) |
| `/dashboard` | IHSG pulse, watchlist with sortable columns, sector heatmap |
| `/stock/[ticker]` | Per-ticker detail (use `.JK` suffix, e.g. `/stock/BBCA.JK`) |
| `/api/quote?ticker=` | Single quote JSON |
| `/api/quotes?tickers=A,B,C` | Batch quotes (serialized to respect Yahoo limits) |
| `/api/chart?ticker=&range=&interval=` | Time series |
| `/api/news?ticker=` | Latest Yahoo Finance news |

## Realtime data — important caveat

The free tier uses Yahoo Finance via curl with HTTP/1.1 and rotation across known edge IPs (`106.10.236.*`, `180.222.114.*`). Yahoo enforces per-edge-IP rate limits: bursts of more than ~5 quote requests within a minute can trigger a 5–15 minute soft-ban. The app mitigates this with:

- In-memory 5-min response cache (`lib/yahoo.ts`)
- Serial fetching in `/api/quotes` (concurrency=1)
- Edge-IP rotation with `curl --resolve`
- Graceful stale-cache fallback when throttled

For true realtime / heavy use, swap the backend in `lib/yahoo.ts` to:
- [Sectors.app](https://sectors.app/) — Indonesian-stocks API-first
- [OHLC.dev IDX API](https://ohlc.dev/indonesia-stock-exchange-idx-api) — realtime + Redis cache

## Ticker convention

Append `.JK` to IDX symbols (BBCA → `BBCA.JK`). IHSG composite = `^JKSE`.
