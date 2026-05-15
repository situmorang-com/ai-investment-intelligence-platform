"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { LESSONS, type LessonCategory } from "@/lib/data";

const CATS: Array<{ key: LessonCategory | "All"; label: string; tone: string }> = [
  { key: "All",         label: "All",          tone: "text-neutral-200" },
  { key: "Value",       label: "Value",        tone: "text-emerald-300" },
  { key: "Behavioral",  label: "Behavioral",   tone: "text-sky-300" },
  { key: "Risk",        label: "Risk",         tone: "text-rose-300" },
  { key: "Macro",       label: "Macro",        tone: "text-amber-300" },
  { key: "Indonesia",   label: "Indonesia",    tone: "text-fuchsia-300" },
  { key: "Process",     label: "Process",      tone: "text-cyan-300" },
];

const STORAGE_KEY = "lessons.read.v1";

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function lessonOfTheDayId(): string {
  const day = Math.floor(Date.now() / 86400000);
  return LESSONS[day % LESSONS.length].id;
}

export default function LessonsPage() {
  const [filter, setFilter] = useState<LessonCategory | "All">("All");
  const [query, setQuery] = useState("");
  const [read, setRead] = useState<Record<string, string>>(() => {
    if (typeof window === "undefined") return {};
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}"); } catch { return {}; }
  });

  const totd = lessonOfTheDayId();

  function toggleRead(id: string) {
    const next = { ...read };
    if (next[id]) delete next[id]; else next[id] = todayKey();
    setRead(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LESSONS.filter((l) =>
      (filter === "All" || l.category === filter) &&
      (!q || l.title.toLowerCase().includes(q) || l.body.toLowerCase().includes(q) || l.source.toLowerCase().includes(q))
    );
  }, [filter, query]);

  const readCount = Object.keys(read).length;
  const pct = Math.round((readCount / LESSONS.length) * 100);

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-5xl px-6 py-8">
        <Link href="/" className="text-sm text-neutral-400 hover:text-neutral-200">← Home</Link>

        <header className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">Lessons library</h1>
            <p className="mt-1 text-sm text-neutral-400">A curated canon. Read one a day for 36 days; revisit forever.</p>
          </div>
          <div className="text-right">
            <div className="text-xs text-neutral-500">Your progress</div>
            <div className="text-sm">
              <span className="font-semibold text-emerald-300">{readCount}</span>
              <span className="text-neutral-500"> / {LESSONS.length} read · {pct}%</span>
            </div>
            <div className="mt-1 h-1 w-32 rounded-full bg-neutral-800">
              <div className="h-1 rounded-full bg-emerald-400" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </header>

        {/* Filters */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {CATS.map((c) => (
            <button key={c.key} onClick={() => setFilter(c.key)}
                    className={`rounded-full border px-3 py-1 text-xs ${filter === c.key ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-200" : "border-neutral-800 text-neutral-400 hover:border-neutral-600"}`}>
              {c.label}
            </button>
          ))}
          <input value={query} onChange={(e) => setQuery(e.target.value)}
                 placeholder="Search title, body, or source"
                 className="ml-auto rounded border border-neutral-700 bg-neutral-900 px-3 py-1 text-xs placeholder-neutral-500 focus:border-emerald-500 focus:outline-none" />
        </div>

        {/* Lesson list */}
        <ul className="mt-6 space-y-3">
          {filtered.map((l) => {
            const isRead = !!read[l.id];
            const isToday = l.id === totd;
            return (
              <li key={l.id} id={l.id}
                  className={`rounded-lg border p-4 transition ${isRead ? "border-neutral-800/60 bg-neutral-900/30 opacity-70" : "border-neutral-800 bg-neutral-900/60"} ${isToday ? "ring-1 ring-emerald-500/50" : ""}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-neutral-500">{l.id}</span>
                    <span className={`rounded-full border border-neutral-800 px-2 py-0.5 text-[10px] uppercase tracking-widest ${tone(l.category)}`}>
                      {l.category}
                    </span>
                    {isToday && (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] uppercase tracking-widest text-emerald-300">Today</span>
                    )}
                  </div>
                  <button onClick={() => toggleRead(l.id)}
                          className={`text-xs ${isRead ? "text-neutral-500 hover:text-neutral-300" : "text-emerald-300 hover:text-emerald-200"}`}>
                    {isRead ? `Read ${read[l.id]}` : "Mark as read"}
                  </button>
                </div>
                <h3 className="mt-1 text-base font-semibold">{l.title}</h3>
                <p className="mt-1 text-sm text-neutral-300">{l.body}</p>
                <p className="mt-2 text-xs text-neutral-500">Source · {l.source}</p>
              </li>
            );
          })}
          {filtered.length === 0 && <li className="text-sm text-neutral-500">No matches.</li>}
        </ul>

        <p className="mt-8 text-xs text-neutral-500">
          Sources: Benjamin Graham, Warren Buffett, Charlie Munger, Philip Fisher, Peter Lynch, Daniel Kahneman, Morgan Housel, John Bogle,
          Howard Marks, Nassim Taleb, Ed Thorp, Harry Markowitz / William Bernstein, Ray Dalio, Lo Kheng Hong, Atul Gawande, Gary Klein,
          and IDX trading rules / Bank Indonesia macro data.
        </p>
      </div>
    </main>
  );
}

function tone(cat: LessonCategory): string {
  switch (cat) {
    case "Value":      return "text-emerald-300";
    case "Behavioral": return "text-sky-300";
    case "Risk":       return "text-rose-300";
    case "Macro":      return "text-amber-300";
    case "Indonesia":  return "text-fuchsia-300";
    case "Process":    return "text-cyan-300";
  }
}
