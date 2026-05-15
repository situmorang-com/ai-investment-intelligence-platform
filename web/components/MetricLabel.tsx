import { METRIC_INFO, type MetricInfo, type Band } from "@/lib/metrics";

const TONE: Record<Band["tone"], { dot: string; text: string }> = {
  good:  { dot: "bg-emerald-400", text: "text-emerald-300" },
  fair:  { dot: "bg-sky-400",     text: "text-sky-300" },
  watch: { dot: "bg-amber-400",   text: "text-amber-300" },
  bad:   { dot: "bg-rose-400",    text: "text-rose-300" },
};

export function MetricLabel({ id, label, align = "left" }: { id: keyof typeof METRIC_INFO; label?: string; align?: "left" | "right" }) {
  const info = METRIC_INFO[id];
  if (!info) return <span>{label ?? id}</span>;
  const display = label ?? info.title;

  return (
    <span className="group relative inline-flex cursor-help items-center gap-1">
      <span>{display}</span>
      <InfoIcon />

      {/* Tooltip — pure CSS, group-hover. Positioned to keep it from clipping at edges. */}
      <span
        className={[
          "pointer-events-none absolute top-full z-30 mt-2 w-72 origin-top scale-95 rounded-lg border border-neutral-700",
          "bg-neutral-950/95 p-3 text-left text-xs leading-snug text-neutral-200 opacity-0 shadow-2xl backdrop-blur",
          "transition-all duration-100 group-hover:scale-100 group-hover:opacity-100 group-focus-within:scale-100 group-focus-within:opacity-100",
          align === "right" ? "right-0" : "left-0",
        ].join(" ")}
      >
        <TooltipBody info={info} />
      </span>
    </span>
  );
}

function TooltipBody({ info }: { info: MetricInfo }) {
  return (
    <>
      <div className="font-semibold text-neutral-100">{info.title}</div>
      <p className="mt-1 text-neutral-300">{info.what}</p>
      {info.formula && (
        <p className="mt-1.5 font-mono text-[10px] text-neutral-500">{info.formula}</p>
      )}

      <ul className="mt-2 space-y-1">
        {info.bands.map((b) => {
          const t = TONE[b.tone];
          return (
            <li key={b.label} className="flex items-start gap-2">
              <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${t.dot}`} />
              <div>
                <span className={`font-medium ${t.text}`}>{b.label}</span>
                <span className="text-neutral-400"> · {b.rule}</span>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-2 border-t border-neutral-800 pt-2 text-[11px] text-neutral-400">
        <span className="font-medium text-fuchsia-300">Indonesia · </span>
        {info.indo}
      </div>
    </>
  );
}

function InfoIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" className="text-neutral-500 group-hover:text-emerald-300" aria-hidden="true">
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.2" />
      <path d="M8 7v4M8 5h.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
