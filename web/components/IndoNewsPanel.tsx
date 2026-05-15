"use client";
import { useEffect, useState } from "react";

type Item = { title: string; link: string; publisher: string; time: number };

export function IndoNewsPanel({ ticker = "^JKSE", title = "Berita IDX terbaru" }: { ticker?: string; title?: string }) {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch(`/api/indonews?ticker=${encodeURIComponent(ticker)}`).then((r) => r.json());
        if (!cancelled) setItems(r.items ?? []);
      } catch {}
    })();
  }, [ticker]);

  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-4">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-medium text-neutral-300">{title}</h3>
        <span className="text-xs text-neutral-500">Google News · ID</span>
      </div>
      <ul className="mt-3 space-y-2">
        {items.length === 0 ? (
          <li className="text-xs text-neutral-500">Loading…</li>
        ) : items.slice(0, 6).map((n) => (
          <li key={n.link} className="border-l-2 border-emerald-500/40 pl-3">
            <a href={n.link} target="_blank" rel="noreferrer" className="block text-sm leading-snug hover:text-emerald-300">{n.title}</a>
            <div className="mt-0.5 text-xs text-neutral-500">{n.publisher}{n.time ? ` · ${timeAgo(n.time)}` : ""}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function timeAgo(t: number) {
  const s = Math.max(1, Math.floor(Date.now() / 1000 - t));
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}
