import type { Verdict } from "@/lib/scoring";

export function Scorecard({ verdict }: { verdict: Verdict }) {
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-neutral-300">Lo Kheng Hong scorecard</h3>
        <span className="text-xs text-neutral-500">{verdict.score}/{verdict.max} checks pass</span>
      </div>
      <ul className="mt-3 space-y-2">
        {verdict.checks.map((c) => (
          <li key={c.id} className="flex items-start gap-3">
            <span
              className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                c.pass ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"
              }`}
              aria-label={c.pass ? "pass" : "fail"}
            >
              {c.pass ? "✓" : "✗"}
            </span>
            <div className="flex-1">
              <div className="text-sm font-medium text-neutral-200">{c.label}</div>
              <div className="text-xs text-neutral-500">{c.detail}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
