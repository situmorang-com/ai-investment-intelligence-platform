# Deploying to Coolify

This app is a Next.js 16 standalone build packaged into a single Docker image. Total runtime image is ~180 MB (Alpine + curl + traced Node modules + .next standalone).

## What's in the box

| File | Purpose |
|---|---|
| `web/Dockerfile` | Multi-stage build: `deps → build → runner`. Runner is Alpine + curl + ca-certificates + standalone server. |
| `web/.dockerignore` | Excludes `.next`, `node_modules`, `.git`, env files from the build context. |
| `web/next.config.ts` | `output: "standalone"` enabled. |

## Why curl is in the runtime image

`lib/yahoo.ts` shells out to `curl` (HTTP/1.1, edge-IP rotation) because Node's built-in `fetch` is TLS-fingerprinted by Yahoo Finance and gets 429-ed. The Alpine runtime image installs `curl` + `ca-certificates` + `tzdata`. Without curl the app would still boot but every quote request would fail.

## Local sanity test (no Docker needed)

```bash
cd web
npm ci
npm run build
node .next/standalone/server.js
# → http://localhost:3000
```

If that works, the Coolify build will work — they run the same `next build` under the hood.

## Coolify setup — step by step

1. **Push to a Git provider** (GitHub / GitLab / Gitea / Bitbucket) that your Coolify instance can read.

2. **In Coolify**: `+ New → Public Repository` (or Private + add deploy key).

3. **Repository URL**: paste your repo.
   **Branch**: `main` (or whichever you deploy from).
   **Base directory**: `/web` ← important, the Next.js app lives in the `web/` subfolder.

4. **Build Pack**: choose **Dockerfile**. Coolify will detect `web/Dockerfile`.

5. **Ports**:
   - Container port: `3000`
   - Public port: `3000` (Coolify will front it with its Traefik proxy + auto-TLS)

6. **Domain**: set the FQDN you want — e.g. `idx.yourdomain.com`. Coolify provisions Let's Encrypt automatically.

7. **Environment variables** — none required. (App uses free Yahoo Finance + Google News RSS.) Optional:
   - `TZ=Asia/Jakarta` so server-side dates render in WIB.
   - `NODE_ENV=production` — already baked into the Dockerfile.

8. **Healthcheck**: already declared in the Dockerfile (`HEALTHCHECK` directive hits `/` every 30 s). Coolify will pick it up.

9. **Resources** — start with the smallest preset (~0.5 vCPU / 512 MB RAM). The app is read-only proxy + static UI; it idles near zero.

10. **Deploy.** First build takes ~3–5 min (npm install + next build). Subsequent deploys are faster because Coolify caches Docker layers.

## Post-deploy verification

After Coolify reports "running":

```bash
curl -sS https://idx.yourdomain.com/ -o /dev/null -w "%{http_code}\n"
curl -sS https://idx.yourdomain.com/api/quote?ticker=BBCA.JK | head -c 200
```

Both should return 200 with live data. If `/api/quote` returns `{"error":"Yahoo HTTP 429"}` repeatedly, the per-IP edge cooldown is active — wait ~5–10 min, the in-image edge-rotation will recover.

## Updating

Push to your tracked branch → Coolify's webhook (or auto-deploy toggle) rebuilds. Zero-downtime deploys are on by default.

## Caveats / known limits

- **Yahoo Finance is free but rate-limited.** Coolify single-instance is fine. If you scale to multiple replicas, each replica has its own in-memory cache and crumb cookie; you'll hit Yahoo 4× harder for no benefit. Stick to 1 replica unless traffic warrants otherwise.
- **Crumb cookie jar lives in `/tmp/aii-yahoo-cookies.txt`.** Container-local; rotates every hour automatically.
- **No persistent storage required.** All user data (watchlist, portfolio, read lessons) is in browser `localStorage`.
- **`curl` in the runtime image is the load-bearing dependency.** If you swap to `distroless`, you must reimplement `lib/yahoo.ts` against Node `fetch` and find another way around Yahoo's TLS fingerprinting (proxy through Cloudflare Workers is one option).

## Image size

| Stage | Size |
|---|---|
| `node:22-alpine` base | 75 MB |
| + curl + ca-certificates + tzdata | +9 MB |
| + `.next/standalone` + static + public | +90 MB |
| **Final runtime** | **~175 MB** |

## Troubleshooting

| Symptom | Fix |
|---|---|
| Build fails with TS errors | `cd web && npm run build` locally first — same error path. |
| All `/api/*` return 429 | Yahoo per-IP cooldown. Wait 10 min; the app rotates edges automatically. |
| `/` loads but watchlist is `—` | Check `docker exec <id> which curl` — curl must be present. |
| TLS / cert errors | `ca-certificates` must be installed in the runtime image (already in Dockerfile). |
| Time stamps off by 7 hours | Set env var `TZ=Asia/Jakarta` in Coolify. |
