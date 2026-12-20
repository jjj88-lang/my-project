"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { KeyboardEvent } from "react";
import { buttonClass } from "@/components/ui/primitives";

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
          className="absolute left-0 top-[12px] h-1 rounded-full bg-pine-600 transition-[width] duration-300 ease-out"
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
              className={`relative z-10 h-7 w-4 rounded-[5px] border-2 transition-[background-color,border-color,transform] duration-200 ease-out group-active:scale-90 ${
                i === active ? "border-sun-600 bg-sun" : i < active ? "border-pine-600 bg-pine-600" : "border-ink/25 bg-white group-hover:border-ink"
              }`}
            />
            <span className={`text-sm sm:text-base ${i === active ? "font-semibold text-ink" : "text-muted group-hover:text-ink"}`}>{s.label}</span>
          </button>
        ))}
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} tabIndex={0} className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div key={stage.key} className="fade-up">
          <h3 className="display text-3xl sm:text-4xl">{stage.focus}</h3>
          <ol className="mt-7 border-t border-ink/10">
            {stage.items.map((it, i) => (
              <li key={it} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 border-b border-ink/10 py-4 text-[1.05rem] leading-snug">
                <span aria-hidden="true" className="num font-semibold text-pine-700">{i + 1}</span>
                <span>{it}</span>
              </li>
            ))}
          </ol>
        </div>
        <div key={`${stage.key}-ours`} className="on-dark fade-up self-start rounded-panel bg-forest p-7 text-white sm:p-9">
          <p className="kicker text-sun">{oursLabel}</p>
          <p className="mt-4 text-lg leading-relaxed">{stage.ours}</p>
          <Link href={ctaHref} className={buttonClass("light", "md", "mt-7")}>
            {cta}
          </Link>
        </div>
      </div>
    </div>
  );
}
