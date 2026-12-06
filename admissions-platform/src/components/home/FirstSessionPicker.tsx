"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { KeyboardEvent } from "react";
import { Arrow, Check } from "@/components/ui/primitives";

interface Option {
  key: string;
  label: string;
  body: string;
  items: readonly string[];
}

/** Lets a visitor choose what their complimentary first session should be, then carries the choice to the booking page. */
export function FirstSessionPicker({ options, chooseLabel, cta, bookHref }: { options: readonly Option[]; chooseLabel: string; cta: string; bookHref: string }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const option = options[active];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (active + delta + options.length) % options.length;
    setActive(next);
    document.getElementById(`${id}-opt-${next}`)?.focus();
  };

  return (
    <div className="rounded-[2rem] border border-line bg-white p-5 shadow-[var(--shadow-lift)] sm:p-7">
      <p id={`${id}-label`} className="text-sm font-semibold text-muted">
        {chooseLabel}
      </p>
      <div role="radiogroup" aria-labelledby={`${id}-label`} onKeyDown={onKey} className="mt-3 grid grid-cols-2 gap-1.5 rounded-2xl bg-paper-2 p-1.5">
        {options.map((o, i) => (
          <button
            key={o.key}
            id={`${id}-opt-${i}`}
            type="button"
            role="radio"
            aria-checked={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`min-h-12 rounded-xl px-3 text-[0.95rem] font-semibold transition-colors ${i === active ? "bg-pine-600 text-white shadow-sm" : "text-ink/75 hover:bg-white hover:text-ink"}`}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div key={option.key} className="fade-up mt-6">
        <p className="text-muted">{option.body}</p>
        <ul className="mt-4 space-y-3.5">
          {option.items.map((it) => (
            <li key={it} className="flex gap-3">
              <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-pine-50 text-pine-700">
                <Check className="size-3.5" />
              </span>
              <span className="leading-relaxed">{it}</span>
            </li>
          ))}
        </ul>
      </div>

      <Link
        href={`${bookHref}?focus=${option.key}`}
        className="group/btn mt-7 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-sun px-7 font-semibold text-ink transition-colors hover:bg-sun-600"
      >
        {cta}
        <Arrow className="transition-transform duration-200 group-hover/btn:translate-x-0.5" />
      </Link>
    </div>
  );
}
