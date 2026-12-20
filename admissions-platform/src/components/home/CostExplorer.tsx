"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import type { KeyboardEvent } from "react";

export interface CostRow {
  slug: string;
  name: string;
  href: string;
  sticker: number | null;
  byIncome: Record<string, number | null>;
}

const usd = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;

/**
 * Average net price by family income, for every college in the explorer. One measure, one hue:
 * the pale bar is the published cost of attendance and the solid bar is what families in the
 * chosen income range paid on average. Each row prints both numbers, so the list is also its own table.
 */
export function CostExplorer({
  rows,
  brackets,
  labels,
  initial = 2,
  preview = 8,
}: {
  rows: CostRow[];
  brackets: { key: string; label: string }[];
  labels: { income: string; net: string; sticker: string; showAll: string; showFewer: string; none: string };
  initial?: number;
  preview?: number;
}) {
  const [active, setActive] = useState(initial);
  const [all, setAll] = useState(false);
  const id = useId();
  const bracket = brackets[active].key;
  const max = useMemo(() => Math.max(...rows.map((r) => r.sticker ?? 0)), [rows]);

  const sorted = useMemo(() => {
    const value = (r: CostRow) => r.byIncome[bracket];
    return [...rows].sort((a, b) => (value(a) ?? Number.POSITIVE_INFINITY) - (value(b) ?? Number.POSITIVE_INFINITY) || a.name.localeCompare(b.name));
  }, [rows, bracket]);
  const shown = all ? sorted : sorted.slice(0, preview);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (active + delta + brackets.length) % brackets.length;
    setActive(next);
    document.getElementById(`${id}-b-${next}`)?.focus();
  };

  return (
    <div className="reveal mt-10 rounded-panel border border-line bg-white p-5 sm:p-8">
      <p id={`${id}-label`} className="text-sm font-semibold text-muted">
        {labels.income}
      </p>
      {/* Wrapping chips on narrow screens, so the chosen range is never cut off; one segmented control once all five fit on a line. */}
      <div className="mt-3">
        <div role="radiogroup" aria-labelledby={`${id}-label`} onKeyDown={onKey} className="flex flex-wrap gap-1.5 lg:inline-flex lg:rounded-full lg:bg-paper-2 lg:p-1.5">
          {brackets.map((b, i) => (
            <button
              key={b.key}
              id={`${id}-b-${i}`}
              type="button"
              role="radio"
              aria-checked={i === active}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={`press min-h-10 whitespace-nowrap rounded-full px-4 text-sm font-semibold ${i === active ? "bg-pine-600 text-white" : "bg-paper-2 text-ink/75 hover:text-ink lg:bg-transparent lg:hover:bg-white"}`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="inline-block h-3 w-6 rounded-full bg-pine-600" />
          {labels.net}
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="inline-block h-3 w-6 rounded-full bg-pine-100" />
          {labels.sticker}
        </span>
      </div>

      <ol className="mt-4" aria-live="polite">
        {shown.map((r) => {
          const net = r.byIncome[bracket];
          const netText = net === null || net === undefined ? labels.none : usd(net);
          const stickerText = r.sticker === null ? labels.none : usd(r.sticker);
          return (
            <li key={r.slug} className="border-t border-line first:border-0">
              <Link
                href={r.href}
                className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-xl px-2 py-3 transition-colors hover:bg-paper-2 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_auto]"
              >
                <span className="truncate font-semibold group-hover:text-pine-700">{r.name}</span>
                <span className="relative order-3 col-span-2 block h-3 sm:order-none sm:col-span-1 sm:h-3.5">
                  <span className="absolute inset-y-0 left-0 rounded-full bg-pine-100 transition-[width] duration-500 ease-out" style={{ width: `${r.sticker ? (r.sticker / max) * 100 : 0}%` }} />
                  <span
                    className="absolute inset-y-0 left-0 rounded-full bg-pine-600 transition-[width] duration-500 ease-out"
                    style={{ width: `${net ? Math.max(1.5, (net / max) * 100) : 0}%` }}
                  />
                </span>
                <span className="flex items-baseline justify-end gap-2 sm:min-w-[11.5rem] sm:gap-3">
                  <span className="num text-lg font-semibold">
                    <span className="sr-only">{labels.net}: </span>
                    {netText}
                  </span>
                  <span className="num text-sm text-muted">
                    <span aria-hidden="true">/ </span>
                    <span className="sr-only">{labels.sticker}: </span>
                    {stickerText}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      {rows.length > preview ? (
        <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className="press mt-5 inline-flex min-h-11 items-center rounded-full border border-ink/15 px-5 text-[0.95rem] font-semibold hover:border-ink/40">
          {all ? labels.showFewer : labels.showAll.replace("{n}", String(rows.length))}
        </button>
      ) : null}
    </div>
  );
}
