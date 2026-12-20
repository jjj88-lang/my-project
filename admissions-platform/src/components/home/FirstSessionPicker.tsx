"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { KeyboardEvent } from "react";
import { buttonClass, chipClass } from "@/components/ui/primitives";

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
    <div className="rounded-card border border-line bg-card p-5 sm:p-8">
      <p id={`${id}-label`} className="kicker">
        {chooseLabel}
      </p>
      <div role="radiogroup" aria-labelledby={`${id}-label`} onKeyDown={onKey} className="mt-4 grid grid-cols-2 gap-2">
        {options.map((o, i) => (
          <button key={o.key} id={`${id}-opt-${i}`} type="button" role="radio" aria-checked={i === active} tabIndex={i === active ? 0 : -1} onClick={() => setActive(i)} className={chipClass(i === active, "min-h-12 !text-[0.9375rem]")}>
            {o.label}
          </button>
        ))}
      </div>

      <div key={option.key} className="fade-up mt-7">
        <p className="text-lg text-ink/85">{option.body}</p>
        <ul className="mt-4 border-t border-line">
          {option.items.map((it) => (
            <li key={it} className="border-b border-line py-3.5 leading-relaxed">
              {it}
            </li>
          ))}
        </ul>
      </div>

      <Link href={`${bookHref}?focus=${option.key}`} className={buttonClass("accent", "lg", "mt-8 w-full")}>
        {cta}
      </Link>
    </div>
  );
}
