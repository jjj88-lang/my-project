"use client";
import { useState } from "react";
import type { Dictionary } from "@/content/en";
import { useLocalStore } from "@/lib/local-store";

type T = Dictionary["tools"];
type Grade = keyof T["grades"];
const GRADES: Grade[] = ["g9", "g10", "g11", "g12"];
const EMPTY: string[] = [];

export function Readiness({ t, grades, gradeLabel, reset, privacy }: { t: T["readiness"]; grades: T["grades"]; gradeLabel: string; reset: string; privacy: string }) {
  const [grade, setGrade] = useState<Grade>("g11");
  const [done, setDone] = useLocalStore<string[]>("trailmark.readiness", EMPTY);
  const items = t.items[grade];
  const cats = Object.keys(t.cats) as (keyof T["readiness"]["cats"])[];
  const toggle = (id: string) => setDone((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const next = items.filter((i) => !done.includes(i.id)).slice(0, 3);
  const total = items.length;
  const count = items.filter((i) => done.includes(i.id)).length;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
      <div>
        <div role="group" aria-label={gradeLabel} className="flex flex-wrap gap-2">
          {GRADES.map((g) => (
            <button key={g} type="button" aria-pressed={grade === g} onClick={() => setGrade(g)} className={`min-h-10 rounded-card border px-5 text-sm font-medium ${grade === g ? "border-lamp bg-ink text-paper" : "border-line bg-card hover:border-ink/50"}`}>
              {grades[g]}
            </button>
          ))}
        </div>
        <h2 className="display mt-10 text-3xl">{t.allTitle}</h2>
        {cats.map((cat) => {
          const list = items.filter((i) => i.cat === cat);
          if (!list.length) return null;
          return (
            <fieldset key={cat} className="mt-8">
              <legend className="eyebrow text-lamp">{t.cats[cat]}</legend>
              <ul className="mt-3 divide-y divide-line rounded-card border border-line bg-card">
                {list.map((i) => (
                  <li key={i.id}>
                    <label className="flex cursor-pointer gap-4 p-5">
                      <input type="checkbox" checked={done.includes(i.id)} onChange={() => toggle(i.id)} className="mt-1 size-5 shrink-0 accent-[#c8451f]" />
                      <span>
                        <span className="block font-medium">{i.text}</span>
                        <span className="mt-1 block text-sm text-muted">{i.why}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
          );
        })}
      </div>
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-card border border-line bg-card p-6 text-ink sm:p-8">
          <p className="eyebrow text-muted">{grades[grade]}</p>
          <p className="display num mt-3 whitespace-normal text-6xl text-lamp" aria-live="polite">
            {t.progress.replace("{done}", String(count)).replace("{total}", String(total))}
          </p>
          <ul className="mt-6 space-y-3">
            {cats.map((cat) => {
              const list = items.filter((i) => i.cat === cat);
              if (!list.length) return null;
              const n = list.filter((i) => done.includes(i.id)).length;
              return (
                <li key={cat}>
                  <div className="flex justify-between text-sm">
                    <span>{t.cats[cat]}</span>
                    <span className="num text-muted">
                      {n}/{list.length}
                    </span>
                  </div>
                  <div className="mt-2 h-[3px] bg-ink/15" aria-hidden="true">
                    <div className="h-[3px] bg-lamp transition-[width] duration-300 ease-out motion-reduce:transition-none" style={{ width: `${(n / list.length) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="mt-6 rounded-card border border-line bg-card p-7">
          <h2 className="text-lg font-semibold">{t.nextTitle}</h2>
          {next.length ? (
            <ol className="mt-4 space-y-4">
              {next.map((i, n) => (
                <li key={i.id} className="flex gap-3">
                  <span className="num text-sm text-lamp">{String(n + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block">{i.text}</span>
                    <span className="mt-0.5 block text-sm text-muted">{i.why}</span>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-muted">{t.nextEmpty}</p>
          )}
        </div>
        <p className="mt-5 text-xs leading-relaxed text-muted">{t.disclaimer}</p>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          {privacy}{" "}
          <button type="button" onClick={() => setDone([])} className="tap underline underline-offset-2 hover:text-ink">
            {reset}
          </button>
        </p>
      </aside>
    </div>
  );
}
