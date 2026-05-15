"use client";
import { useMemo } from "react";
import Link from "next/link";
import { LESSONS, type LessonCategory } from "@/lib/data";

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

export function LessonOfTheDay() {
  // Deterministic rotation by UTC day so it changes once per day, same lesson for every visitor.
  const lesson = useMemo(() => {
    const day = Math.floor(Date.now() / 86400000);
    return LESSONS[day % LESSONS.length];
  }, []);

  return (
    <Link href={`/lessons#${lesson.id}`}
          className="block rounded-lg border border-amber-500/30 bg-gradient-to-br from-amber-500/5 via-neutral-950 to-neutral-950 p-4 hover:border-amber-500/60">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-amber-300">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400" />
          Lesson of the day
          <span className={`ml-1 ${tone(lesson.category)}`}>· {lesson.category}</span>
        </div>
        <span className="text-xs text-neutral-500">{lesson.id} · {LESSONS.length} total</span>
      </div>
      <div className="mt-2 text-base font-semibold">{lesson.title}</div>
      <p className="mt-1 text-sm text-neutral-300">{lesson.body}</p>
      <p className="mt-2 text-xs text-neutral-500">Source · {lesson.source}</p>
      <p className="mt-2 text-xs text-emerald-300 hover:underline">Open full library →</p>
    </Link>
  );
}
