"use client";
import { useState } from "react";
import type { Dictionary } from "@/content/en";

type T = Dictionary["tools"];
type Grade = keyof T["grades"];
const GRADES: Grade[] = ["g9", "g10", "g11", "g12"];
const SEASONS = ["fall", "winter", "spring", "summer"] as const;

export function Timeline({ t, grades, print }: { t: T["timeline"]; grades: T["grades"]; print: string }) {
  const [from, setFrom] = useState<Grade>("g9");
  const shown = GRADES.slice(GRADES.indexOf(from));
  return (
    <div>
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label={t.from} className="flex flex-wrap items-center gap-2">
          <span className="eyebrow mr-2 text-muted">{t.from}</span>
          {GRADES.map((g) => (
            <button key={g} type="button" aria-pressed={from === g} onClick={() => setFrom(g)} className={`min-h-10 rounded-full border px-5 text-sm font-medium ${from === g ? "border-pine-600 bg-pine-600 text-white" : "border-line bg-card hover:border-ink/50"}`}>
              {grades[g]}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => window.print()} className="min-h-10 rounded-full border border-line bg-card px-5 text-sm font-medium hover:border-ink/50">
          {print}
        </button>
      </div>
      <ol className="mt-10 space-y-12">
        {shown.map((g) => (
          <li key={g} className="grid gap-6 lg:grid-cols-[12rem_1fr]">
            <h2 className="display text-4xl lg:sticky lg:top-24 lg:self-start">{grades[g]}</h2>
            <ol className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
              {SEASONS.map((s) => (
                <li key={s} className="bg-card p-6">
                  <h3 className="eyebrow text-pine-700">{t.seasons[s]}</h3>
                  <ul className="mt-3 space-y-3 text-[0.95rem] leading-relaxed">
                    {t.plan[g][s].map((line) => (
                      <li key={line} className="flex gap-2.5">
                        <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-sun" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
      <p className="mt-10 max-w-3xl text-sm leading-relaxed text-muted">{t.disclaimer}</p>
    </div>
  );
}
