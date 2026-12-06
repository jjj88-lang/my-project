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
        <div aria-hidden="true" className="trail-h absolute inset-x-0 top-[13px]" />
        <div
          aria-hidden="true"
          className="absolute left-0 top-[12px] h-1 rounded-full bg-pine-600 transition-[width] duration-500 ease-[var(--ease-out-expo)]"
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
            className="group relative flex flex-col items-center gap-3 rounded-lg pb-2 text-center"
          >
            <span
              className={`relative z-10 h-7 w-4 rounded-[5px] border-2 transition-colors duration-300 ${
                i === active ? "border-sun-600 bg-sun" : i < active ? "border-pine-600 bg-pine-600" : "border-ink/25 bg-white group-hover:border-ink"
              }`}
            />
            <span className={`text-sm sm:text-base ${i === active ? "font-semibold text-ink" : "text-muted group-hover:text-ink"}`}>{s.label}</span>
          </button>
        ))}
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} tabIndex={0} className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div key={stage.key}>
          <h3 className="display text-3xl sm:text-4xl">{stage.focus}</h3>
          <ul className="mt-7 space-y-2.5">
            {stage.items.map((it, i) => (
              <li key={it} className="flex gap-4 rounded-2xl bg-white px-5 py-4 text-[1.05rem]">
                <span className="num mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-pine-50 text-sm font-semibold text-pine-700">{i + 1}</span>
                <span>{it}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="on-dark self-start rounded-[2rem] bg-forest p-7 text-white sm:p-9">
          <p className="kicker text-sun">{oursLabel}</p>
          <p className="mt-4 text-lg leading-relaxed">{stage.ours}</p>
          <Link href={ctaHref} className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-[0.95rem] font-semibold text-ink hover:bg-paper-2">
            {cta}
          </Link>
        </div>
      </div>
    </div>
  );
}
