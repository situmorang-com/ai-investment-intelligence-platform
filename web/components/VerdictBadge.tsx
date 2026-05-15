import type { Verdict } from "@/lib/scoring";

const STYLES: Record<Verdict["tier"], { bg: string; border: string; text: string; dot: string; label: string }> = {
  healthy: { bg: "bg-emerald-500/10", border: "border-emerald-500/40", text: "text-emerald-300", dot: "bg-emerald-400", label: "Healthy" },
  watch:   { bg: "bg-amber-500/10",   border: "border-amber-500/40",   text: "text-amber-300",   dot: "bg-amber-400",   label: "Watch" },
  avoid:   { bg: "bg-rose-500/10",    border: "border-rose-500/40",    text: "text-rose-300",    dot: "bg-rose-400",    label: "Avoid" },
  unknown: { bg: "bg-neutral-500/10", border: "border-neutral-500/40", text: "text-neutral-400", dot: "bg-neutral-500", label: "No data" },
};

export function VerdictBadge({ verdict, size = "md" }: { verdict: Verdict; size?: "sm" | "md" | "lg" }) {
  const s = STYLES[verdict.tier];
  const pad = size === "lg" ? "px-4 py-2 text-base" : size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border ${s.border} ${s.bg} ${pad} font-medium ${s.text}`}>
      <span className={`h-2 w-2 rounded-full ${s.dot}`} />
      {s.label}
      {verdict.tier !== "unknown" && (
        <span className="text-xs opacity-70">{verdict.score}/{verdict.max}</span>
      )}
    </span>
  );
}

export function VerdictDot({ tier }: { tier: Verdict["tier"] }) {
  const s = STYLES[tier];
  return <span title={s.label} className={`inline-block h-2.5 w-2.5 rounded-full ${s.dot}`} />;
}
