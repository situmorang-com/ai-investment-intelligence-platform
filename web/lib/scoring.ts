import type { Fundamentals } from "./yahoo";

export type Check = { id: string; label: string; pass: boolean; detail: string };
export type Verdict = { tier: "healthy" | "watch" | "avoid" | "unknown"; score: number; max: number; checks: Check[] };

// Lo Kheng Hong–inspired rulebook for Indonesian equities.
export function scoreCompany(f: Fundamentals): Verdict {
  const checks: Check[] = [];

  // 1. Profitable last fiscal year
  const last = f.income[f.income.length - 1];
  const profitableLY = !!last && (last.netIncome ?? 0) > 0;
  checks.push({
    id: "profitable_ly",
    label: "Profitable last year",
    pass: profitableLY,
    detail: last
      ? `Net income ${formatIDR(last.netIncome)} in ${last.year}`
      : "No reported income statement",
  });

  // 2. Consistently profitable (>=3 of last 4 years)
  const last4 = f.income.slice(-4);
  const profitYears = last4.filter((r) => (r.netIncome ?? 0) > 0).length;
  checks.push({
    id: "consistent",
    label: "Consistently profitable",
    pass: profitYears >= 3,
    detail: `${profitYears}/${last4.length || 0} of last 4 years profitable`,
  });

  // 3. Strong ROE (>= 15%)
  const roe = f.returnOnEquity;
  checks.push({
    id: "roe",
    label: "ROE ≥ 15%",
    pass: roe != null && roe >= 0.15,
    detail: roe != null ? `ROE ${(roe * 100).toFixed(1)}%` : "ROE unknown",
  });

  // 4. Reasonable P/E (< 25)
  const pe = f.trailingPE;
  checks.push({
    id: "pe",
    label: "P/E < 25",
    pass: pe != null && pe > 0 && pe < 25,
    detail: pe != null ? `P/E ${pe.toFixed(1)}` : "P/E unknown",
  });

  // 5. Pays dividend
  const dy = f.dividendYield;
  checks.push({
    id: "dividend",
    label: "Pays dividend",
    pass: dy != null && dy > 0,
    detail: dy != null && dy > 0 ? `Yield ${(dy * 100).toFixed(2)}%` : "No dividend",
  });

  const score = checks.filter((c) => c.pass).length;
  const max = checks.length;
  const anyData = roe != null || pe != null || f.income.length > 0;
  const tier = !anyData ? "unknown" : score >= 4 ? "healthy" : score >= 2 ? "watch" : "avoid";
  return { tier, score, max, checks };
}

export function formatIDR(n: number | null | undefined): string {
  if (n == null || !isFinite(n)) return "—";
  const abs = Math.abs(n);
  if (abs >= 1e12) return `${(n / 1e12).toFixed(2)}T IDR`;
  if (abs >= 1e9) return `${(n / 1e9).toFixed(2)}B IDR`;
  if (abs >= 1e6) return `${(n / 1e6).toFixed(2)}M IDR`;
  return `${n.toLocaleString("en-US")} IDR`;
}

export function formatPct(n: number | null | undefined, digits = 1): string {
  if (n == null || !isFinite(n)) return "—";
  return `${(n * 100).toFixed(digits)}%`;
}
