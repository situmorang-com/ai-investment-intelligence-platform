// Plain-English metric explanations + good/fair/watch/bad bands, with
// Indonesia-specific context. Centralized so /compare, /stock, and any
// future surface can show the same tooltip.

export type Band = { tone: "good" | "fair" | "watch" | "bad"; label: string; rule: string };

export type MetricInfo = {
  /** Short headline shown as the tooltip title. */
  title: string;
  /** One-sentence explanation. */
  what: string;
  /** Optional formula. */
  formula?: string;
  /** Ordered list of qualitative bands, top = strongest signal. */
  bands: Band[];
  /** Indonesia-specific calibration / examples. */
  indo: string;
};

export const METRIC_INFO: Record<string, MetricInfo> = {
  scorecard: {
    title: "Lo Kheng Hong scorecard",
    what:
      "A 5-check verdict that filters out unprofitable or speculative companies. Inspired by Lo Kheng Hong, Indonesia's most quoted value investor.",
    bands: [
      { tone: "good",  label: "Healthy", rule: "Passes 4–5 of 5 checks" },
      { tone: "watch", label: "Watch",   rule: "Passes 2–3 of 5" },
      { tone: "bad",   label: "Avoid",   rule: "Passes 0–1 of 5" },
    ],
    indo:
      "Big-4 banks (BBCA, BBRI, BMRI, BBNI), telco (TLKM), and quality consumer names (UNVR, ICBP) typically score 4–5/5. Loss-making tech (GOTO, BUKA) lands at 0–1.",
  },

  pe: {
    title: "P/E (trailing)",
    what:
      "Price-to-earnings on the last 12 months of profit. Roughly: how many years of current earnings you're paying for the stock today.",
    formula: "Price ÷ trailing-12-month EPS",
    bands: [
      { tone: "good",  label: "Cheap",       rule: "< 15 — classic value zone" },
      { tone: "fair",  label: "Fair",        rule: "15 – 25" },
      { tone: "watch", label: "Pricey",      rule: "25 – 40 — priced for growth, watch closely" },
      { tone: "bad",   label: "Expensive / loss", rule: "> 40 or negative" },
    ],
    indo:
      "IDX market-cap-weighted P/E ≈ 13–16 long-term. Banks 7–13 normal (BMRI 7, BBRI 8, BBCA 13). Consumer staples often 20–30. Loss-makers (GOTO) have no meaningful P/E.",
  },

  forwardPE: {
    title: "Forward P/E",
    what:
      "P/E using next-12-month consensus earnings instead of trailing. If forward < trailing, analysts expect earnings to grow.",
    formula: "Price ÷ next-12-month estimated EPS",
    bands: [
      { tone: "good",  label: "Cheap",  rule: "< 15" },
      { tone: "fair",  label: "Fair",   rule: "15 – 25" },
      { tone: "watch", label: "Pricey", rule: "25 – 40" },
      { tone: "bad",   label: "Expensive / loss", rule: "> 40 or negative" },
    ],
    indo:
      "Comparing forward vs trailing reveals growth expectations: BBCA forward 12.7 vs trailing 13.1 → analysts expect modest growth.",
  },

  roe: {
    title: "Return on Equity (ROE)",
    what:
      "How much profit the company generates per rupiah of shareholder equity. Higher = better economics.",
    formula: "Net income ÷ shareholder equity",
    bands: [
      { tone: "good",  label: "Excellent", rule: "≥ 15% — Lo Kheng Hong threshold" },
      { tone: "fair",  label: "Decent",    rule: "8 – 15%" },
      { tone: "watch", label: "Weak",      rule: "0 – 8%" },
      { tone: "bad",   label: "Negative",  rule: "< 0% — destroying equity" },
    ],
    indo:
      "Top IDX names: BBCA 23%, BMRI 21%, UNVR historically > 100% (high-payout/low-equity model). Industrials 10–15%. Loss-makers like GOTO have deeply negative ROE.",
  },

  margin: {
    title: "Profit margin",
    what:
      "Share of each rupiah of revenue that becomes net profit. Reflects pricing power and cost discipline.",
    formula: "Net income ÷ revenue",
    bands: [
      { tone: "good",  label: "Durable",  rule: "≥ 15%" },
      { tone: "fair",  label: "Healthy",  rule: "5 – 15%" },
      { tone: "watch", label: "Thin",     rule: "0 – 5%" },
      { tone: "bad",   label: "Negative", rule: "< 0%" },
    ],
    indo:
      "Indonesian banks run 30–55% margins (BBCA 53%). Telcos 15–25%. Consumer staples 10–15%. Retailers / distributors 2–5%. Loss-making tech (GOTO) below 0%.",
  },

  div: {
    title: "Dividend yield",
    what:
      "Annual dividend in cash, expressed as a percentage of today's share price. Real income on top of capital appreciation.",
    formula: "Trailing 12-month dividends ÷ price",
    bands: [
      { tone: "good",  label: "Income payer",      rule: "3 – 7% — sustainable" },
      { tone: "fair",  label: "High income",       rule: "7 – 10%" },
      { tone: "watch", label: "Suspiciously high", rule: "> 10% — could signal price drop or cut risk" },
      { tone: "bad",   label: "No dividend",       rule: "0% — growth co. or troubled" },
    ],
    indo:
      "IDX dividend culture is strong. BBRI 13%, BMRI 11%, BBCA 5.5%. Coal names (PTBA, ITMG) often double-digit but cyclical. Check payout ratio to judge sustainability.",
  },

  payout: {
    title: "Payout ratio",
    what:
      "Share of earnings paid out as dividends. Below 100% means the company retains capital; above 100% means dividends exceed earnings (often unsustainable).",
    formula: "Dividends paid ÷ net income",
    bands: [
      { tone: "good",  label: "Balanced",   rule: "30 – 70%" },
      { tone: "fair",  label: "High",       rule: "70 – 90%" },
      { tone: "watch", label: "Stretched",  rule: "> 90%" },
      { tone: "bad",   label: "> 100%",     rule: "Paying more than it earns — cut risk" },
    ],
    indo:
      "BBCA 65% (balanced), BBRI 88% (high but covered by ROE), commodities often spike >100% in cycle peaks then cut sharply.",
  },

  revGrowth: {
    title: "Revenue growth (YoY)",
    what:
      "Top-line growth vs the same period last year. Confirms the business is still expanding.",
    formula: "(This year revenue − last year) ÷ last year",
    bands: [
      { tone: "good",  label: "Strong",     rule: "≥ 10%" },
      { tone: "fair",  label: "Steady",     rule: "3 – 10%" },
      { tone: "watch", label: "Flat",       rule: "-3 to +3% — mature or stalling" },
      { tone: "bad",   label: "Shrinking",  rule: "< -3%" },
    ],
    indo:
      "Indonesian banks 5–15% normal. Cyclicals (mining, CPO) swing widely with commodity prices — read in the context of CPO/coal/nickel cycle.",
  },

  earnGrowth: {
    title: "Earnings growth (YoY)",
    what:
      "Bottom-line growth vs same period last year. More volatile than revenue because operating leverage amplifies both up and down.",
    formula: "(This year net income − last year) ÷ |last year|",
    bands: [
      { tone: "good",  label: "Compounding", rule: "≥ 10%" },
      { tone: "fair",  label: "Modest",      rule: "0 – 10%" },
      { tone: "watch", label: "Slipping",    rule: "-10 – 0%" },
      { tone: "bad",   label: "Falling",     rule: "< -10%" },
    ],
    indo:
      "Banks usually grow earnings 5–15% in a stable BI rate regime. Miners can post 50%+ in commodity rallies and -50% in busts.",
  },

  upside: {
    title: "Analyst upside",
    what:
      "Gap between today's price and the consensus 12-month target across covering analysts. Useful directional signal, not a guarantee.",
    formula: "(Mean target − current price) ÷ current price",
    bands: [
      { tone: "good",  label: "Bullish",  rule: "> +20%" },
      { tone: "fair",  label: "Modest",   rule: "+5 – +20%" },
      { tone: "watch", label: "Neutral",  rule: "-5 – +5%" },
      { tone: "bad",   label: "Bearish",  rule: "< -5%" },
    ],
    indo:
      "Analysts on IDX names tend to lag price — extreme upside (e.g. BBCA +46%) often appears after a sharp selloff. Combine with our scorecard tier before acting.",
  },
};
