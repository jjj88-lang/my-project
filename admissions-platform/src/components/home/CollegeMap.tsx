"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Arrow } from "@/components/ui/primitives";

export interface MapCollege {
  slug: string;
  name: string;
  shortName: string;
  place: string;
  state: string;
  region: string | null;
  x: number;
  y: number;
  ivy: boolean;
  control: "public" | "private";
  kind: "university" | "liberal-arts";
  tags: string[];
  stats: { label: string; value: string }[];
  href: string;
  photo: { src: string; alt: string; focus: string; credit: string } | null;
}

type RegionKey = "us" | "northeast" | "california";
type FilterKey = "all" | "ivy" | "public" | "private" | "liberal-arts";

const W = 960;
const H = 600;

/** Scale and offset that bring a set of points to fill the map frame. */
function frameFor(points: { x: number; y: number }[], pad: number) {
  if (points.length === 0) return { k: 1, tx: 0, ty: 0 };
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs) - pad;
  const maxX = Math.max(...xs) + pad;
  const minY = Math.min(...ys) - pad;
  const maxY = Math.max(...ys) + pad;
  const k = Math.min(W / (maxX - minX), H / (maxY - minY));
  return { k, tx: W / 2 - ((minX + maxX) / 2) * k, ty: H / 2 - ((minY + maxY) / 2) * k };
}

const matches = (c: MapCollege, f: FilterKey) =>
  f === "all" ? true : f === "ivy" ? c.ivy : f === "liberal-arts" ? c.kind === "liberal-arts" : c.control === f;

/**
 * An interactive map of the colleges in the explorer. The map itself is a picture for sighted pointer
 * users; the "Choose a college" list beside it does the same job for keyboards and screen readers, and
 * the College Explorer is the full table view of the same data.
 *
 * `children` is the base map (country outline and state borders), rendered on the server so the path
 * data is not shipped twice.
 */
export function CollegeMap({
  colleges,
  labels,
  children,
}: {
  colleges: MapCollege[];
  labels: {
    map: string;
    region: string;
    regions: Record<RegionKey, string>;
    filter: string;
    filters: Record<FilterKey, string>;
    list: string;
    profile: string;
  };
  children: ReactNode;
}) {
  const [selected, setSelected] = useState(colleges[0]?.slug ?? "");
  const [hovered, setHovered] = useState<string | null>(null);
  const [region, setRegion] = useState<RegionKey>("us");
  const [filter, setFilter] = useState<FilterKey>("all");

  const frames = useMemo(
    () => ({
      us: { k: 1, tx: 0, ty: 0 },
      northeast: frameFor(colleges.filter((c) => c.region === "northeast"), 26),
      california: frameFor(colleges.filter((c) => c.state === "CA"), 60),
    }),
    [colleges],
  );
  const { k, tx, ty } = frames[region];
  const current = colleges.find((c) => c.slug === selected) ?? colleges[0];
  const label = colleges.find((c) => c.slug === (hovered ?? selected));
  // Draw the selected and hovered dots last so they sit on top of their neighbours.
  const order = useMemo(() => {
    const rank = (c: MapCollege) => (c.slug === selected ? 2 : c.slug === hovered ? 1 : 0);
    return [...colleges].sort((a, b) => rank(a) - rank(b));
  }, [colleges, selected, hovered]);

  if (!current) return null;
  const chip = (on: boolean) =>
    `min-h-9 rounded-full px-3.5 text-sm font-semibold transition-colors ${on ? "bg-pine-600 text-white" : "bg-white text-ink/75 hover:text-ink border border-line"}`;

  return (
    <div className="reveal mt-12 grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <div className="rounded-[2rem] bg-paper-2 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label={labels.region} className="flex flex-wrap gap-1.5">
            {(Object.keys(labels.regions) as RegionKey[]).map((r) => (
              <button key={r} type="button" aria-pressed={region === r} onClick={() => setRegion(r)} className={chip(region === r)}>
                {labels.regions[r]}
              </button>
            ))}
          </div>
          <div role="group" aria-label={labels.filter} className="flex flex-wrap gap-1.5">
            {(Object.keys(labels.filters) as FilterKey[]).map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={chip(filter === f)}>
                {labels.filters[f]}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mt-4 overflow-hidden rounded-3xl bg-white">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={labels.map} className="block h-auto w-full select-none">
            <g style={{ transform: `translate(${tx}px, ${ty}px) scale(${k})`, transition: "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)" }}>
              {children}
              {order.map((c) => {
                const on = c.slug === selected;
                const dim = !matches(c, filter) && !on;
                return (
                  <g
                    key={c.slug}
                    transform={`translate(${c.x} ${c.y})`}
                    onPointerEnter={() => setHovered(c.slug)}
                    onPointerLeave={() => setHovered((h) => (h === c.slug ? null : h))}
                    onClick={() => setSelected(c.slug)}
                    className="cursor-pointer"
                    opacity={dim ? 0.22 : 1}
                  >
                    {on ? <circle r={8 / k} fill="none" stroke="#e9a516" strokeWidth={2 / k} className="ping-soft" /> : null}
                    <circle r={14 / k} fill="transparent" />
                    <circle r={(on ? 8 : c.slug === hovered ? 7 : 5.5) / k} fill={on ? "#f7b731" : "#1b4d3e"} stroke={on ? "#111a15" : "#ffffff"} strokeWidth={(on ? 2 : 1.5) / k} />
                  </g>
                );
              })}
              {label ? (
                <text
                  x={label.x}
                  y={label.y - 14 / k}
                  textAnchor={label.x * k + tx > W - 130 ? "end" : label.x * k + tx < 130 ? "start" : "middle"}
                  fontSize={15 / k}
                  fontWeight={700}
                  fill="#111a15"
                  stroke="#ffffff"
                  strokeWidth={4 / k}
                  paintOrder="stroke"
                  strokeLinejoin="round"
                  className="pointer-events-none"
                >
                  {label.shortName}
                </text>
              ) : null}
            </g>
          </svg>
        </div>

        <label className="mt-4 flex flex-wrap items-center gap-3 text-sm font-semibold">
          {labels.list}
          <select value={current.slug} onChange={(e) => setSelected(e.target.value)} className="min-h-11 min-w-0 flex-1 rounded-full border border-ink/20 bg-white px-4 text-[0.95rem] font-normal">
            {[...colleges]
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
          </select>
        </label>
      </div>

      <article aria-live="polite" className="flex flex-col overflow-hidden rounded-[2rem] border border-line bg-white shadow-[var(--shadow-soft)]">
        <div className="relative aspect-[16/10] bg-sage">
          {current.photo ? (
            <Image key={current.photo.src} src={current.photo.src} alt={current.photo.alt} fill sizes="(min-width: 1024px) 420px, 100vw" className="fade-up object-cover" style={{ objectPosition: current.photo.focus }} />
          ) : null}
          <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
            {current.tags.map((t) => (
              <span key={t} className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm">
                {t}
              </span>
            ))}
          </div>
        </div>
        <div key={current.slug} className="fade-up flex flex-1 flex-col p-6 sm:p-7">
          <h3 className="display text-2xl sm:text-3xl">{current.name}</h3>
          <p className="mt-1 text-muted">{current.place}</p>
          <dl className="mt-5 grid grid-cols-2 gap-2.5">
            {current.stats.map((s) => (
              <div key={s.label} className="rounded-2xl bg-paper-2 p-3.5">
                <dt className="text-xs text-muted">{s.label}</dt>
                <dd className="num mt-1 text-lg font-semibold">{s.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-auto pt-6">
            <Link href={current.href} className="group/btn inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-pine-600 px-5 text-[0.95rem] font-semibold text-white transition-colors hover:bg-pine-700">
              {labels.profile}
              <Arrow className="transition-transform duration-200 group-hover/btn:translate-x-0.5" />
            </Link>
            {current.photo ? <p className="mt-3 text-center text-xs text-muted">{current.photo.credit}</p> : null}
          </div>
        </div>
      </article>
    </div>
  );
}
