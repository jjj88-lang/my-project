"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import type { KeyboardEvent } from "react";
import { buttonClass } from "@/components/ui/primitives";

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
    <div className="mt-12 grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* Phones: a grid of chips with the answer straight below. Wide screens: the names as a column of title-card lines. */}
      <div role="tablist" aria-label={labels.tabs} aria-orientation="vertical" onKeyDown={onKey} className="grid grid-cols-2 gap-2 self-start lg:block lg:border-t lg:border-line">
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
            className={`tab-title press flex min-h-12 items-center rounded-card border px-3 py-2 text-left text-sm font-[650] leading-tight lg:min-h-0 lg:w-full lg:rounded-none lg:border-0 lg:border-b lg:border-line lg:bg-transparent lg:px-0 lg:py-3 ${
              i === active ? "border-ink bg-ink text-paper lg:text-lamp" : "border-ink/25 text-ink/80 hover:border-ink hover:text-ink lg:text-ink/55"
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} tabIndex={0} className="border-t border-line pt-7 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-3">
        <div key={item.slug} className="fade-up flex h-full flex-col">
          <h3 className="text-2xl font-[650] leading-snug">{item.name}</h3>
          <p className="mt-3 max-w-[52ch] text-lg leading-relaxed text-muted">{item.tagline}</p>

          <p className="kicker mt-9">{labels.includes}</p>
          <ul className="mt-3 grid gap-x-10 border-t border-line sm:grid-cols-2">
            {item.includes.slice(0, 6).map((line) => (
              <li key={line} className="border-b border-line py-3 text-[0.9375rem] leading-snug">
                {line}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="flex gap-1.5">
              {item.mentors.map((m) => (
                <span key={m.name} className="relative inline-flex h-12 w-10 items-center justify-center overflow-hidden bg-card text-xs font-semibold text-lamp">
                  {m.photo ? <Image src={m.photo} alt="" fill sizes="40px" className="portrait object-cover" style={{ objectPosition: m.position }} /> : <span aria-hidden="true">{m.initials}</span>}
                </span>
              ))}
            </span>
            <p className="text-sm text-muted">
              <span className="font-semibold text-ink">{labels.mentors}:</span> {item.mentors.map((m) => m.name).join(", ")}
            </p>
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-9">
            <Link href={item.href} className={buttonClass("ghost")}>
              {labels.details}
            </Link>
            <Link href={bookHref} className="link-underline py-2 font-semibold">
              {labels.book}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
