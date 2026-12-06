"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { KeyboardEvent } from "react";

interface Stage {
  key: string;
  label: string;
  focus: string;
  items: readonly string[];
  ours: string;
}

/** Tabbed view of the four high-school stages, with arrow-key navigation (WAI-ARIA tabs pattern). */
export function Journey({ stages, oursLabel, cta, ctaHref }: { stages: readonly Stage[]; oursLabel: string; cta: string; ctaHref: string }) {
  const [active, setActive] = useState(2);
  const id = useId();

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    let next = active;
    if (delta) next = (active + delta + stages.length) % stages.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = stages.length - 1;
    else return;
    e.preventDefault();
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  };

  const stage = stages[active];
  return (
    <div className="reveal mt-14">
      <div role="tablist" aria-orientation="horizontal" onKeyDown={onKey} className="relative grid grid-cols-4">
        <div aria-hidden="true" className="absolute inset-x-0 top-[9px] h-px bg-ink/15" />
        <div
          aria-hidden="true"
          className="absolute left-0 top-[9px] h-px bg-ember-600 transition-[width] duration-500 ease-[var(--ease-out-expo)]"
          style={{ width: `${((active + 0.5) / stages.length) * 100}%` }}
        />
        {stages.map((s, i) => (
          <button
            key={s.key}
            id={`${id}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className="group relative flex flex-col items-center gap-3 pb-2 text-center"
          >
            <span
              className={`relative z-10 size-[19px] rounded-full border-2 transition-colors duration-300 ${
                i === active ? "border-ember-600 bg-ember-600" : i < active ? "border-ember-600 bg-paper-2" : "border-ink/30 bg-paper-2 group-hover:border-ink"
              }`}
            />
            <span className={`text-sm sm:text-base ${i === active ? "font-semibold text-ink" : "text-muted group-hover:text-ink"}`}>{s.label}</span>
          </button>
        ))}
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} tabIndex={0} className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div key={stage.key}>
          <h3 className="display text-4xl sm:text-5xl">{stage.focus}</h3>
          <ul className="mt-8 space-y-4">
            {stage.items.map((it, i) => (
              <li key={it} className="flex gap-4 border-t border-ink/10 pt-4 text-lg">
                <span className="num mt-1 text-sm text-ember-700">{String(i + 1).padStart(2, "0")}</span>
                <span>{it}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="self-start rounded-2xl bg-night p-7 text-paper on-dark sm:p-9">
          <p className="eyebrow text-ember">{oursLabel}</p>
          <p className="mt-4 text-lg leading-relaxed">{stage.ours}</p>
          <Link href={ctaHref} className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-paper px-5 text-[0.95rem] font-medium text-ink hover:bg-white">
            {cta}
          </Link>
        </div>
      </div>
    </div>
  );
}
