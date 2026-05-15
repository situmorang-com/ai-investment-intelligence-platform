import type { Fundamentals } from "@/lib/yahoo";

const REC_STYLE: Record<string, { label: string; color: string }> = {
  strong_buy: { label: "Strong Buy", color: "text-emerald-300 bg-emerald-500/10 border-emerald-500/40" },
  buy:        { label: "Buy",        color: "text-emerald-300 bg-emerald-500/10 border-emerald-500/40" },
  hold:       { label: "Hold",       color: "text-amber-300 bg-amber-500/10 border-amber-500/40" },
  underperform:{ label: "Underperform", color: "text-rose-300 bg-rose-500/10 border-rose-500/40" },
  sell:       { label: "Sell",       color: "text-rose-300 bg-rose-500/10 border-rose-500/40" },
};

export function AnalystCard({ f }: { f: Fundamentals }) {
  if (!f.targetMean || !f.currentPrice) return null;
  const upside = ((f.targetMean - f.currentPrice) / f.currentPrice) * 100;
  const rec = f.recommendation ? REC_STYLE[f.recommendation] : null;

  // Position of currentPrice within target low/high range
  const lo = f.targetLow ?? f.targetMean;
  const hi = f.targetHigh ?? f.targetMean;
  const span = Math.max(hi - lo, 1);
  const pct = Math.min(100, Math.max(0, ((f.currentPrice - lo) / span) * 100));
  const meanPct = Math.min(100, Math.max(0, ((f.targetMean - lo) / span) * 100));

  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-4">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-medium text-neutral-300">Analyst consensus</h3>
        <span className="text-xs text-neutral-500">{f.numAnalysts ?? "?"} analysts</span>
      </div>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <div>
          <div className="text-xs text-neutral-500">Target (mean)</div>
          <div className="text-xl font-semibold">{f.targetMean.toLocaleString("en-US", { maximumFractionDigits: 2 })}</div>
        </div>
        <div>
          <div className="text-xs text-neutral-500">Upside</div>
          <div className={`text-xl font-semibold ${upside >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
            {upside >= 0 ? "+" : ""}{upside.toFixed(1)}%
          </div>
        </div>
        {rec && (
          <span className={`rounded-full border px-2 py-0.5 text-xs ${rec.color}`}>{rec.label}</span>
        )}
      </div>

      {/* Range bar */}
      <div className="mt-4">
        <div className="relative h-2 rounded-full bg-neutral-800">
          <div className="absolute h-2 rounded-full bg-emerald-500/30" style={{ left: 0, right: 0 }} />
          <div className="absolute -top-0.5 h-3 w-0.5 bg-emerald-300" style={{ left: `${meanPct}%` }} title="Mean target" />
          <div className="absolute -top-1 h-4 w-0.5 bg-neutral-100" style={{ left: `${pct}%` }} title="Current price" />
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-neutral-500">
          <span>Low {lo.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
          <span>Now {f.currentPrice.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
          <span>High {hi.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
        </div>
      </div>
    </div>
  );
}

export function OwnershipCard({ f }: { f: Fundamentals }) {
  if (f.insidersPct == null && f.institutionsPct == null) return null;
  const ins = (f.insidersPct ?? 0) * 100;
  const inst = (f.institutionsPct ?? 0) * 100;
  const free = Math.max(0, 100 - ins - inst);
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-4">
      <h3 className="text-sm font-medium text-neutral-300">Ownership</h3>
      <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-neutral-800">
        <div className="bg-amber-400/70" style={{ width: `${ins}%` }} title={`Insiders ${ins.toFixed(1)}%`} />
        <div className="bg-sky-400/70" style={{ width: `${inst}%` }} title={`Institutions ${inst.toFixed(1)}%`} />
        <div className="bg-neutral-600/70" style={{ width: `${free}%` }} title={`Free float ${free.toFixed(1)}%`} />
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
        <Legend dot="bg-amber-400/70"  label="Insiders"    value={`${ins.toFixed(1)}%`} />
        <Legend dot="bg-sky-400/70"     label="Institutions" value={`${inst.toFixed(1)}%`} />
        <Legend dot="bg-neutral-600/70" label="Free float"  value={`${free.toFixed(1)}%`} />
      </div>
    </div>
  );
}
function Legend({ dot, label, value }: { dot: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-sm ${dot}`} />
      <span className="text-neutral-400">{label}</span>
      <span className="ml-auto font-medium text-neutral-200">{value}</span>
    </div>
  );
}

export function CalendarCard({ f }: { f: Fundamentals }) {
  const items: Array<{ label: string; date: number | null }> = [
    { label: "Next earnings", date: f.earningsDate },
    { label: "Ex-dividend",   date: f.exDividendDate },
  ].filter((x) => x.date != null);
  if (items.length === 0) return null;
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-4">
      <h3 className="text-sm font-medium text-neutral-300">Upcoming dates</h3>
      <ul className="mt-3 space-y-2">
        {items.map((i) => {
          const d = new Date((i.date ?? 0) * 1000);
          const days = Math.round((d.getTime() - Date.now()) / 86400000);
          return (
            <li key={i.label} className="flex items-center justify-between text-sm">
              <span className="text-neutral-400">{i.label}</span>
              <span className="text-right">
                <span className="text-neutral-200">{d.toLocaleDateString("en-CA")}</span>
                <span className="ml-2 text-xs text-neutral-500">{days >= 0 ? `in ${days}d` : `${-days}d ago`}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
