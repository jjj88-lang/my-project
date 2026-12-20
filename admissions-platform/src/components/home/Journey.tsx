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
    <div className="mt-14">
      <div role="tablist" aria-orientation="horizontal" onKeyDown={onKey} className="grid grid-cols-4 border-t border-line">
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
            className={`display -mt-px min-h-14 border-t-2 pr-2 pt-3 text-left text-xl transition-colors duration-200 sm:text-3xl ${i === active ? "border-lamp text-ink" : "border-transparent text-ink/50 hover:text-ink"}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} tabIndex={0} className="mt-12 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div key={stage.key} className="fade-up">
          <h3 className="display text-5xl">{stage.focus}</h3>
          <ol className="mt-8 border-t border-line">
            {stage.items.map((it, i) => (
              <li key={it} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 border-b border-line py-4 leading-snug">
                <span aria-hidden="true" className="num font-semibold text-lamp">
                  {i + 1}
                </span>
                <span>{it}</span>
              </li>
            ))}
          </ol>
        </div>
        <div key={`${stage.key}-ours`} className="fade-up self-start border-t border-line pt-5 lg:mt-[4.6rem]">
          <p className="kicker">{oursLabel}</p>
          <p className="mt-3 max-w-[44ch] text-lg leading-relaxed">{stage.ours}</p>
          <Link href={ctaHref} className={buttonClass("ghost", "md", "mt-7")}>
            {cta}
          </Link>
        </div>
      </div>
    </div>
  );
}
