"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LQ45, DEFAULT_WATCHLIST, MACRO_INSTRUMENTS } from "@/lib/data";

const ROUTES = [
  { kind: "page" as const, label: "Dashboard",    path: "/dashboard" },
  { kind: "page" as const, label: "LQ45 screener", path: "/screener" },
  { kind: "page" as const, label: "Portfolio",     path: "/portfolio" },
  { kind: "page" as const, label: "Compare two stocks", path: "/compare" },
  { kind: "page" as const, label: "About / lessons",    path: "/about" },
];

export function SearchPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault(); setOpen(true);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault(); setOpen(true);
      } else if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 10); }, [open]);

  const tickerUniverse = useMemo(() => {
    const set = new Set<string>([...LQ45, ...DEFAULT_WATCHLIST, "^JKSE", ...MACRO_INSTRUMENTS.map(m => m.symbol)]);
    return Array.from(set);
  }, []);

  const results = useMemo(() => {
    const term = q.trim().toUpperCase();
    if (!term) return { pages: ROUTES.slice(0, 4), tickers: tickerUniverse.slice(0, 8) };
    const pages = ROUTES.filter((r) => r.label.toUpperCase().includes(term));
    const tickers = tickerUniverse.filter((t) => t.toUpperCase().includes(term)).slice(0, 12);
    return { pages, tickers };
  }, [q, tickerUniverse]);

  function go(path: string) { setOpen(false); setQ(""); router.push(path); }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim().toUpperCase();
    if (!term) return;
    if (results.tickers[0]) return go(`/stock/${encodeURIComponent(results.tickers[0])}`);
    let s = term; if (!s.includes(".") && s !== "^JKSE") s = `${s}.JK`;
    go(`/stock/${encodeURIComponent(s)}`);
  }

  if (!open) return (
    <button onClick={() => setOpen(true)} className="fixed bottom-4 right-4 z-30 rounded-full border border-neutral-700 bg-neutral-900/90 px-3 py-2 text-xs text-neutral-400 shadow-lg backdrop-blur hover:text-neutral-100 sm:bottom-6 sm:right-6">
      Search <kbd className="ml-1 rounded bg-neutral-800 px-1.5 py-0.5 font-mono">/</kbd>
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-neutral-950/70 p-4 pt-24 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div className="w-full max-w-xl rounded-xl border border-neutral-800 bg-neutral-950 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={onSubmit} className="border-b border-neutral-800 p-3">
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)}
                 placeholder="Search ticker, page, or function (BBCA, screener…)"
                 className="w-full bg-transparent text-base outline-none placeholder:text-neutral-600" />
        </form>
        <div className="max-h-[60vh] overflow-auto p-2">
          {results.tickers.length > 0 && (
            <Section title="Tickers">
              {results.tickers.map((t) => (
                <Row key={t} onClick={() => go(`/stock/${encodeURIComponent(t)}`)}>
                  <span className="font-mono text-emerald-300">{t}</span>
                  <span className="text-xs text-neutral-500">/stock/{t}</span>
                </Row>
              ))}
            </Section>
          )}
          {results.pages.length > 0 && (
            <Section title="Pages">
              {results.pages.map((p) => (
                <Row key={p.path} onClick={() => go(p.path)}>
                  <span>{p.label}</span>
                  <span className="text-xs text-neutral-500">{p.path}</span>
                </Row>
              ))}
            </Section>
          )}
          {results.tickers.length === 0 && results.pages.length === 0 && (
            <div className="px-3 py-6 text-sm text-neutral-500">No matches. Press Enter to try <span className="font-mono text-emerald-300">/stock/{q.trim().toUpperCase()}.JK</span></div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-neutral-800 px-3 py-2 text-[10px] text-neutral-500">
          <span><kbd className="rounded bg-neutral-900 px-1.5">↵</kbd> open · <kbd className="rounded bg-neutral-900 px-1.5">Esc</kbd> close</span>
          <span><kbd className="rounded bg-neutral-900 px-1.5">/</kbd> or <kbd className="rounded bg-neutral-900 px-1.5">⌘K</kbd> to open</span>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="px-1 py-1">
      <div className="px-2 py-1 text-[10px] uppercase tracking-widest text-neutral-500">{title}</div>
      <div>{children}</div>
    </div>
  );
}
function Row({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full items-center justify-between rounded px-3 py-2 text-left text-sm hover:bg-neutral-900">
      {children}
    </button>
  );
}
