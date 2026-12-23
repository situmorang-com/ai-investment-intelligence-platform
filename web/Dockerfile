# syntax=docker/dockerfile:1.7
# Multi-stage build for Next.js 16 standalone output.
# Runtime image includes curl + ca-certificates because lib/yahoo.ts shells out to curl
# (Node fetch is fingerprinted by Yahoo Finance's edge and 429s).

# ───────────────────────── deps ─────────────────────────
FROM node:22.24.0-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --ignore-scripts

# ───────────────────────── build ─────────────────────────
FROM node:22.24.0-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ───────────────────────── runner ─────────────────────────
FROM node:22.24.0-alpine AS runner
WORKDIR /app

# curl is REQUIRED by lib/yahoo.ts (HTTP/1.1 + edge rotation against Yahoo Finance).
# ca-certificates for TLS, tzdata so dates display in WIB if you set TZ=Asia/Jakarta.
RUN apk add --no-cache curl ca-certificates tzdata && \
    addgroup -S app && adduser -S app -G app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Standalone server + traced node_modules
COPY --from=build --chown=app:app /app/.next/standalone ./
# Static assets are not copied into standalone by default; ship them explicitly.
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public

USER app
EXPOSE 3000

# Lightweight HTTP healthcheck — hits /api/health, which makes no external calls,
# so a Yahoo rate-limit can't flap the container.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD curl -fsS http://127.0.0.1:3000/api/health -o /dev/null || exit 1

CMD ["node", "server.js"]
