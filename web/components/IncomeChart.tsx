import type { YearRow } from "@/lib/yahoo";
import { formatIDR } from "@/lib/scoring";

export function IncomeChart({ rows }: { rows: YearRow[] }) {
  if (!rows.length) return <p className="text-sm text-neutral-500">No income statement available.</p>;

  const all = rows.flatMap((r) => [r.revenue ?? 0, r.netIncome ?? 0]);
  const max = Math.max(...all, 1);
  const min = Math.min(...all, 0);
  const span = max - min || 1;

  const W = 720, H = 220, P = 40;
  const innerW = W - P * 2;
  const innerH = H - P * 2;
  const groupW = innerW / rows.length;
  const barW = (groupW - 12) / 2;
  const zeroY = P + ((max - 0) / span) * innerH;
  const scaleY = (v: number) => P + ((max - v) / span) * innerH;

  return (
    <div>
      <div className="flex items-center gap-4 text-xs text-neutral-400">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-sky-400" /> Revenue</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" /> Net income</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full">
        <line x1={P} y1={zeroY} x2={W - P} y2={zeroY} stroke="#404040" strokeDasharray="2 3" />
        {rows.map((r, i) => {
          const gx = P + i * groupW + 6;
          const rev = r.revenue ?? 0;
          const ni = r.netIncome ?? 0;
          const revTop = scaleY(Math.max(rev, 0));
          const revBot = scaleY(Math.min(rev, 0));
          const niTop = scaleY(Math.max(ni, 0));
          const niBot = scaleY(Math.min(ni, 0));
          return (
            <g key={r.year}>
              <rect x={gx} y={revTop} width={barW} height={Math.max(2, revBot - revTop)} fill="#38bdf8" rx={2} />
              <rect x={gx + barW + 4} y={niTop} width={barW} height={Math.max(2, niBot - niTop)} fill={ni >= 0 ? "#34d399" : "#f87171"} rx={2} />
              <text x={gx + barW + 2} y={H - P + 16} fontSize="11" textAnchor="middle" fill="#a3a3a3">{r.year}</text>
              <text x={gx + barW + 2} y={zeroY < H / 2 ? niBot + 12 : niTop - 4} fontSize="10" textAnchor="middle" fill="#9ca3af">
                {formatIDR(ni)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
