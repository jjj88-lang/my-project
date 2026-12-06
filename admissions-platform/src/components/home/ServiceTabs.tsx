"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import type { KeyboardEvent } from "react";
import { Arrow, Check } from "@/components/ui/primitives";

export interface ServiceTab {
  slug: string;
  name: string;
  body: string;
  tagline: string;
  includes: readonly string[];
  mentors: { name: string; initials: string; photo: string | null; position?: string }[];
  href: string;
}

/** The services as a tab list (WAI-ARIA tabs pattern): choose one on the left, read what it includes on the right. */
export function ServiceTabs({ items, labels, bookHref }: { items: ServiceTab[]; labels: { tabs: string; includes: string; mentors: string; details: string; book: string }; bookHref: string }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const item = items[active];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    let next = active;
    if (delta) next = (active + delta + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    else return;
    e.preventDefault();
    setActive(next);
    const tab = document.getElementById(`${id}-tab-${next}`);
    tab?.focus();
    tab?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  return (
    <div className="reveal mt-12 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
      <div className="relative -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0 lg:overflow-visible">
        <div role="tablist" aria-label={labels.tabs} aria-orientation="vertical" onKeyDown={onKey} className="flex gap-2 lg:flex-col lg:gap-1.5">
          {items.map((s, i) => (
            <button
              key={s.slug}
              id={`${id}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-controls={`${id}-panel`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={`group flex shrink-0 items-center justify-between gap-4 rounded-full px-5 py-3 text-left font-semibold transition-colors lg:w-full lg:rounded-2xl lg:py-4 lg:text-lg ${
                i === active ? "bg-pine-600 text-white" : "bg-paper-2 text-ink/80 hover:bg-sage hover:text-ink lg:bg-transparent"
              }`}
            >
              <span className="whitespace-nowrap lg:whitespace-normal">{s.name}</span>
              <Arrow className={`hidden transition-transform lg:block ${i === active ? "text-sun" : "text-ink/30 group-hover:translate-x-1 group-hover:text-ink/60"}`} />
            </button>
          ))}
        </div>
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} tabIndex={0} className="rounded-[2rem] bg-paper-2 p-6 sm:p-9">
        <div key={item.slug} className="fade-up flex h-full flex-col">
          <h3 className="display text-3xl sm:text-4xl">{item.name}</h3>
          <p className="mt-3 text-lg leading-relaxed text-muted">{item.tagline}</p>

          <p className="eyebrow mt-8 text-muted">{labels.includes}</p>
          <ul className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {item.includes.slice(0, 6).map((line) => (
              <li key={line} className="flex gap-3 text-[0.97rem] leading-snug">
                <Check className="mt-0.5 text-pine-600" />
                {line}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="flex -space-x-2.5">
              {item.mentors.map((m) => (
                <span key={m.name} className="relative inline-flex size-10 items-center justify-center overflow-hidden rounded-full border-2 border-paper-2 bg-pine-100 text-xs font-semibold text-pine-700">
                  {m.photo ? <Image src={m.photo} alt="" fill sizes="40px" className="object-cover" style={{ objectPosition: m.position }} /> : <span aria-hidden="true">{m.initials}</span>}
                </span>
              ))}
            </span>
            <p className="text-sm text-muted">
              <span className="font-semibold text-ink">{labels.mentors}:</span> {item.mentors.map((m) => m.name).join(", ")}
            </p>
          </div>

          <div className="mt-auto flex flex-wrap gap-3 pt-8">
            <Link href={item.href} className="group/btn inline-flex min-h-11 items-center gap-2 rounded-full bg-pine-600 px-5 text-[0.95rem] font-semibold text-white transition-colors hover:bg-pine-700">
              {labels.details}
              <Arrow className="transition-transform duration-200 group-hover/btn:translate-x-0.5" />
            </Link>
            <Link href={bookHref} className="inline-flex min-h-11 items-center rounded-full border border-ink/15 bg-white px-5 text-[0.95rem] font-semibold transition-colors hover:border-ink/40">
              {labels.book}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
