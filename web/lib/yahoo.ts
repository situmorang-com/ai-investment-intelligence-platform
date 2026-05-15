import { execFile } from "node:child_process";
import { promisify } from "node:util";
const execFileP = promisify(execFile);

const UA = "Mozilla/5.0";

// Yahoo response shape is dynamic per endpoint — type as a recursive optional-property bag
// so TS allows chained access without sprinkling casts at every call site.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type YahooResponse = any;

type CacheEntry = { ts: number; data: Record<string, unknown> };
const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 min cache to survive Yahoo cooldowns

// Yahoo quoteSummary requires a crumb cookie pair.
const COOKIE_JAR = "/tmp/aii-yahoo-cookies.txt";
let crumbCache: { ts: number; crumb: string } | null = null;
const CRUMB_TTL_MS = 60 * 60 * 1000;

async function getCrumb(): Promise<string> {
  if (crumbCache && Date.now() - crumbCache.ts < CRUMB_TTL_MS) return crumbCache.crumb;
  await execFileP("curl", ["-sS", "--http1.1", "-A", UA, "-c", COOKIE_JAR, "-o", "/dev/null", "https://fc.yahoo.com"], { maxBuffer: 1024 * 1024 });
  const { stdout } = await execFileP("curl", ["-sS", "--http1.1", "-A", UA, "-b", COOKIE_JAR, "https://query2.finance.yahoo.com/v1/test/getcrumb"], { maxBuffer: 1024 * 1024 });
  const crumb = stdout.trim();
  if (!crumb || crumb.includes("\n")) throw new Error("Failed to obtain Yahoo crumb");
  crumbCache = { ts: Date.now(), crumb };
  return crumb;
}

async function authedFetchOnce(url: string, crumb: string): Promise<{ code: number; body: string }> {
  const sep = url.includes("?") ? "&" : "?";
  const full = `${url}${sep}crumb=${encodeURIComponent(crumb)}`;
  const { stdout } = await execFileP("curl", ["-sS", "--http1.1", "-A", UA, "-b", COOKIE_JAR, "-w", "\n__HTTP__%{http_code}", full], { maxBuffer: 8 * 1024 * 1024 });
  const idx = stdout.lastIndexOf("\n__HTTP__");
  const body = idx >= 0 ? stdout.slice(0, idx) : stdout;
  const code = idx >= 0 ? parseInt(stdout.slice(idx + 9), 10) : 0;
  return { code, body };
}

async function authedFetch(url: string): Promise<YahooResponse> {
  let crumb = await getCrumb();
  let { code, body } = await authedFetchOnce(url, crumb);
  // 401 = stale crumb/cookie; force-refresh once.
  if (code === 401) {
    crumbCache = null;
    crumb = await getCrumb();
    ({ code, body } = await authedFetchOnce(url, crumb));
  }
  if (code !== 200) throw new Error(`Yahoo HTTP ${code}`);
  return JSON.parse(body);
}

// Yahoo rate-limits per edge IP; rotate across known edges to avoid 429.
const YAHOO_EDGES = [
  "106.10.236.37",
  "106.10.236.40",
  "180.222.114.11",
  "180.222.114.12",
  "180.222.114.13",
  "180.222.114.14",
];

async function curlAttempt(url: string, edgeIp: string | null): Promise<{ code: number; body: string }> {
  const args = ["-sS", "--http1.1", "--max-time", "10"];
  for (const host of ["query1.finance.yahoo.com", "query2.finance.yahoo.com"]) {
    if (edgeIp) args.push("--resolve", `${host}:443:${edgeIp}`);
  }
  args.push(
    "-A", UA,
    "-w", "\n__HTTP__%{http_code}",
    url,
  );
  const { stdout } = await execFileP("curl", args, { maxBuffer: 8 * 1024 * 1024 });
  const idx = stdout.lastIndexOf("\n__HTTP__");
  const body = idx >= 0 ? stdout.slice(0, idx) : stdout;
  const code = idx >= 0 ? parseInt(stdout.slice(idx + 9), 10) : 0;
  return { code, body };
}

async function yfetchOnce(url: string): Promise<YahooResponse> {
  const order = [...YAHOO_EDGES].sort(() => Math.random() - 0.5);
  order.push(""); // final fallback: default DNS
  let lastCode = 0;
  for (const ip of order) {
    try {
      const { code, body } = await curlAttempt(url, ip || null);
      if (code === 200) return JSON.parse(body);
      lastCode = code;
      if (code !== 429) break;
    } catch {
      // try next edge
    }
  }
  throw new Error(`Yahoo HTTP ${lastCode || "??"}`);
}

async function yfetch(url: string): Promise<YahooResponse> {
  const hit = cache.get(url);
  const now = Date.now();
  if (hit && now - hit.ts < CACHE_TTL_MS) return hit.data;
  try {
    const data = await yfetchOnce(url);
    cache.set(url, { ts: Date.now(), data });
    return data;
  } catch (e) {
    if (hit) return hit.data; // serve stale when throttled
    throw e instanceof Error ? e : new Error(String(e));
  }
}

// serialize batch fetches with a small concurrency cap
export async function mapLimit<T, R>(items: T[], limit: number, fn: (t: T) => Promise<R>): Promise<PromiseSettledResult<R>[]> {
  const results: PromiseSettledResult<R>[] = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= items.length) return;
      try { results[i] = { status: "fulfilled", value: await fn(items[i]) }; }
      catch (e) { results[i] = { status: "rejected", reason: e }; }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

export type Quote = {
  symbol: string;
  name: string;
  currency: string;
  price: number;
  previousClose: number;
  change: number;
  changePct: number;
  dayHigh: number;
  dayLow: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  volume: number;
  marketTime: number;
};

export async function getChart(symbol: string, range = "1d", interval = "5m") {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}&includePrePost=false`;
  const j = await yfetch(url);
  const r = j?.chart?.result?.[0];
  if (!r) throw new Error("No chart data");
  const meta = r.meta;
  const ts: number[] = r.timestamp ?? [];
  const closes: (number | null)[] = r.indicators?.quote?.[0]?.close ?? [];
  return { meta, timestamps: ts, closes };
}

export async function getQuote(symbol: string): Promise<Quote> {
  const { meta } = await getChart(symbol, "5d", "1d");
  const price = meta.regularMarketPrice ?? 0;
  const prev = meta.chartPreviousClose ?? meta.previousClose ?? price;
  return {
    symbol: meta.symbol,
    name: meta.longName || meta.shortName || meta.symbol,
    currency: meta.currency || "IDR",
    price,
    previousClose: prev,
    change: price - prev,
    changePct: prev ? ((price - prev) / prev) * 100 : 0,
    dayHigh: meta.regularMarketDayHigh ?? 0,
    dayLow: meta.regularMarketDayLow ?? 0,
    fiftyTwoWeekHigh: meta.fiftyTwoWeekHigh ?? 0,
    fiftyTwoWeekLow: meta.fiftyTwoWeekLow ?? 0,
    volume: meta.regularMarketVolume ?? 0,
    marketTime: meta.regularMarketTime ?? 0,
  };
}

export type YearRow = { year: number; revenue: number | null; netIncome: number | null };
export type Fundamentals = {
  symbol: string;
  marketCap: number | null;
  trailingPE: number | null;
  forwardPE: number | null;
  dividendYield: number | null;
  payoutRatio: number | null;
  eps: number | null;
  epsForward: number | null;
  returnOnEquity: number | null;
  profitMargin: number | null;
  revenueGrowth: number | null;
  earningsGrowth: number | null;
  totalCash: number | null;
  totalDebt: number | null;
  netIncomeTTM: number | null;
  income: YearRow[];
  // Analyst & holders & calendar
  currentPrice: number | null;
  targetMean: number | null;
  targetHigh: number | null;
  targetLow: number | null;
  numAnalysts: number | null;
  recommendation: string | null;     // "strong_buy" | "buy" | "hold" | ...
  insidersPct: number | null;
  institutionsPct: number | null;
  earningsDate: number | null;
  exDividendDate: number | null;
};

const fundCache = new Map<string, { ts: number; data: Fundamentals }>();
const FUND_TTL_MS = 60 * 60 * 1000;

function num(v: unknown): number | null {
  if (v && typeof v === "object" && "raw" in (v as Record<string, unknown>)) {
    const r = (v as { raw: unknown }).raw;
    return typeof r === "number" ? r : null;
  }
  return null;
}

export async function getFundamentals(symbol: string): Promise<Fundamentals> {
  const hit = fundCache.get(symbol);
  if (hit && Date.now() - hit.ts < FUND_TTL_MS) return hit.data;
  const url = `https://query2.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(symbol)}?modules=summaryDetail,defaultKeyStatistics,financialData,incomeStatementHistory,majorHoldersBreakdown,calendarEvents`;
  const j = await authedFetch(url);
  const res = (j as { quoteSummary?: { result?: Array<Record<string, Record<string, unknown>>> } })?.quoteSummary?.result?.[0];
  if (!res) throw new Error("No fundamentals data");
  const sd = res.summaryDetail ?? {};
  const ks = res.defaultKeyStatistics ?? {};
  const fd = res.financialData ?? {};
  const mh = res.majorHoldersBreakdown ?? {};
  const ce = res.calendarEvents ?? {};
  const ish = (res.incomeStatementHistory as { incomeStatementHistory?: Array<Record<string, unknown>> })?.incomeStatementHistory ?? [];

  const income: YearRow[] = ish.map((row) => {
    const end = (row.endDate as { raw?: number } | undefined)?.raw;
    const year = end ? new Date(end * 1000).getUTCFullYear() : 0;
    return { year, revenue: num(row.totalRevenue), netIncome: num(row.netIncome) };
  }).filter((r) => r.year > 0).sort((a, b) => a.year - b.year);

  const data: Fundamentals = {
    symbol,
    marketCap: num(sd.marketCap),
    trailingPE: num(sd.trailingPE),
    forwardPE: num(sd.forwardPE),
    dividendYield: num(sd.dividendYield),
    payoutRatio: num(sd.payoutRatio),
    eps: num(ks.trailingEps),
    epsForward: num(ks.forwardEps),
    returnOnEquity: num(fd.returnOnEquity),
    profitMargin: num(fd.profitMargins) ?? num(ks.profitMargins),
    revenueGrowth: num(fd.revenueGrowth),
    earningsGrowth: num(fd.earningsGrowth),
    totalCash: num(fd.totalCash),
    totalDebt: num(fd.totalDebt),
    netIncomeTTM: num((ks as Record<string, unknown>).netIncomeToCommon ?? null),
    income,
    currentPrice: num(fd.currentPrice),
    targetMean: num(fd.targetMeanPrice),
    targetHigh: num(fd.targetHighPrice),
    targetLow: num(fd.targetLowPrice),
    numAnalysts: num(fd.numberOfAnalystOpinions),
    recommendation: typeof fd.recommendationKey === "string" ? fd.recommendationKey : null,
    insidersPct: num(mh.insidersPercentHeld),
    institutionsPct: num(mh.institutionsPercentHeld),
    earningsDate: (() => {
      const e = (ce.earnings as { earningsDate?: Array<{ raw?: number }> } | undefined)?.earningsDate;
      return e && e[0]?.raw ? e[0].raw : null;
    })(),
    exDividendDate: num(ce.exDividendDate),
  };
  fundCache.set(symbol, { ts: Date.now(), data });
  return data;
}

// Indonesian news via Google News RSS. Returns a normalized list.
export async function getIndoNews(symbol: string, limit = 8) {
  // Strip .JK suffix for nicer queries
  const base = symbol.replace(/\.JK$/i, "");
  const query = symbol === "^JKSE" ? "IHSG saham" : `${base} saham`;
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=id&gl=ID&ceid=ID:id`;
  try {
    const { stdout } = await execFileP("curl", ["-sS", "--http1.1", "-A", UA, "--max-time", "10", url], { maxBuffer: 4 * 1024 * 1024 });
    const items: Array<{ title: string; link: string; publisher: string; time: number }> = [];
    const re = /<item>([\s\S]*?)<\/item>/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(stdout)) && items.length < limit) {
      const block = m[1];
      const title = block.match(/<title>(.*?)<\/title>/)?.[1] ?? "";
      const link = block.match(/<link>(.*?)<\/link>/)?.[1] ?? "";
      const pub = block.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] ?? "";
      const source = block.match(/<source[^>]*>(.*?)<\/source>/)?.[1] ?? "";
      // Title format from Google News: "Headline - Publisher"
      const sep = title.lastIndexOf(" - ");
      const cleanTitle = sep > 0 ? title.slice(0, sep) : title;
      const publisher = source || (sep > 0 ? title.slice(sep + 3) : "Google News");
      items.push({
        title: decodeHTMLEntities(cleanTitle),
        link,
        publisher: decodeHTMLEntities(publisher),
        time: Math.floor(new Date(pub).getTime() / 1000) || 0,
      });
    }
    return items;
  } catch {
    return [];
  }
}

function decodeHTMLEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

export async function getNews(symbol: string) {
  const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(symbol)}&newsCount=8&quotesCount=0`;
  try {
    const j = await yfetch(url);
    return (j.news ?? []).map((n: { uuid: string; title: string; publisher: string; link: string; providerPublishTime: number }) => ({
      uuid: n.uuid,
      title: n.title,
      publisher: n.publisher,
      link: n.link,
      time: n.providerPublishTime,
    }));
  } catch {
    return [];
  }
}
