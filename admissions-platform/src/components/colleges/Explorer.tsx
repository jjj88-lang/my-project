"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useLocalStore } from "@/lib/local-store";
import { buttonClass, chipClass } from "@/components/ui/primitives";
import { Scatter } from "./Scatter";
import { pct, tierOf, usd, type ExplorerLabels, type SlimCollege } from "./types";

type Filter = "all" | "ivy" | "public" | "private" | "liberal-arts" | "saved";
type Sort = "selective" | "accessible" | "cost" | "net" | "earnings" | "name";
const FILTERS: Filter[] = ["all", "ivy", "public", "private", "liberal-arts", "saved"];
const SORTS: Sort[] = ["selective", "accessible", "cost", "net", "earnings", "name"];
const REGIONS = ["any", "northeast", "midwest", "south", "west"] as const;
const EMPTY: string[] = [];
const MAX_COMPARE = 4;
const PAGE = 16;
const GRID = "lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.5fr)_repeat(3,minmax(0,1fr))_11rem]";

const asc = (a: number | null, b: number | null) => (a === null ? 1 : b === null ? -1 : a - b);

export function Explorer({ rows, t, basePath, initialFilter = "all" }: { rows: SlimCollege[]; t: ExplorerLabels; basePath: string; initialFilter?: Filter }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>(initialFilter);
  const [region, setRegion] = useState<(typeof REGIONS)[number]>("any");
  const [sort, setSort] = useState<Sort>("selective");
  const [view, setView] = useState<"list" | "chart">("list");
  const [saved, setSaved] = useLocalStore<string[]>("trailmark.savedColleges", EMPTY);
  const [picked, setPicked] = useLocalStore<string[]>("trailmark.compare", EMPTY);
  const [notice, setNotice] = useState("");
  const [limit, setLimit] = useState(PAGE);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = rows.filter((r) => {
      if (needle && !`${r.name} ${r.shortName} ${r.city} ${r.state}`.toLowerCase().includes(needle)) return false;
      if (region !== "any" && r.region !== region) return false;
      if (filter === "ivy") return r.ivy;
      if (filter === "public" || filter === "private") return r.control === filter;
      if (filter === "liberal-arts") return r.kind === "liberal-arts";
      if (filter === "saved") return saved.includes(r.slug);
      return true;
    });
    const by: Record<Sort, (a: SlimCollege, b: SlimCollege) => number> = {
      selective: (a, b) => asc(a.rate, b.rate),
      accessible: (a, b) => asc(a.rate === null ? null : -a.rate, b.rate === null ? null : -b.rate),
      cost: (a, b) => asc(a.cost, b.cost),
      net: (a, b) => asc(a.net, b.net),
      earnings: (a, b) => asc(a.earnings === null ? null : -a.earnings, b.earnings === null ? null : -b.earnings),
      name: (a, b) => a.shortName.localeCompare(b.shortName),
    };
    return [...out].sort(by[sort]);
  }, [rows, q, filter, region, sort, saved]);

  const maxRate = Math.max(...rows.map((r) => r.rate ?? 0), 0.01);
  const toggleSaved = (slug: string) => setSaved((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  const togglePicked = (slug: string) => {
    if (!picked.includes(slug) && picked.length >= MAX_COMPARE) {
      setNotice(t.compareMax);
      return;
    }
    setNotice("");
    setPicked((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  };
  const reset = () => {
    setQ("");
    setFilter("all");
    setRegion("any");
  };
  const field = "h-12 rounded-card border border-ink/30 bg-card px-4 text-base text-ink outline-none transition-colors duration-150 hover:border-ink/50 focus-visible:border-ink";

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <label className="block flex-1">
          <span className="eyebrow block text-muted">{t.searchLabel}</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.searchPlaceholder} className={`${field} mt-2 w-full`} autoComplete="off" />
        </label>
        <label className="block">
          <span className="eyebrow block text-muted">{t.regionLabel}</span>
          <select value={region} onChange={(e) => setRegion(e.target.value as typeof region)} className={`${field} mt-2 w-full pr-8 lg:w-44`}>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {t.regions[r]}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="eyebrow block text-muted">{t.sortLabel}</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={`${field} mt-2 w-full pr-8 lg:w-60`}>
            {SORTS.map((s) => (
              <option key={s} value={s}>
                {t.sorts[s]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label={t.filterLabel} className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={chipClass(filter === f)}
            >
              {t.filters[f]}
              {f === "saved" && saved.length ? <span className="num ml-1.5 text-xs opacity-70">{saved.length}</span> : null}
            </button>
          ))}
        </div>
        <div role="group" aria-label={t.viewLabel} className="inline-flex gap-2">
          {(["list", "chart"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={chipClass(view === v)}>
              {t.views[v]}
            </button>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="num mt-6 text-xs text-muted">
        {t.results.replace("{n}", String(shown.length)).replace("{total}", String(rows.length))}
      </p>

      {shown.length === 0 ? (
        <div className="mt-4 rounded-card border border-dashed border-line p-10 text-center">
          <p className="text-muted">{filter === "saved" && saved.length === 0 ? t.savedEmpty : t.none}</p>
          <button type="button" onClick={reset} className="link-underline mt-3 py-2 font-semibold">
            {t.clear}
          </button>
        </div>
      ) : view === "chart" ? (
        <div className="mt-4">
          <Scatter rows={shown} t={t} basePath={basePath} />
        </div>
      ) : (
        <>
        <div aria-hidden="true" className={`eyebrow mt-5 hidden items-end gap-x-8 pb-3 text-muted lg:grid ${GRID}`}>
          <span />
          <span>{t.cols.admitRate}</span>
          <span>{t.cols.sat}</span>
          <span>{t.cols.cost}</span>
          <span>{t.cols.net}</span>
          <span />
        </div>
        <ul className="mt-4 divide-y divide-line border-y border-line lg:mt-0">
          {shown.slice(0, limit).map((r) => {
            const tier = tierOf(r.rate);
            const isSaved = saved.includes(r.slug);
            const isPicked = picked.includes(r.slug);
            return (
              <li key={r.slug} className={`grid grid-cols-2 gap-x-8 gap-y-4 py-6 lg:items-center lg:py-5 ${GRID}`}>
                <div className="col-span-2 min-w-0 lg:col-span-1">
                  {/* The name is set like the admitted list on the homepage: type, never a logo. */}
                  <h2 className="display text-3xl">
                    <Link href={`${basePath}/${r.slug}`} className="transition-colors duration-200 hover:text-lamp">
                      {r.name}
                    </Link>
                  </h2>
                  <p className="mt-2 text-sm text-muted">
                    {r.city}, {r.state} · {t.tags[r.control]}
                    {r.ivy ? ` · ${t.tags.ivy}` : ""}
                    {r.kind === "liberal-arts" ? ` · ${t.tags["liberal-arts"]}` : ""}
                  </p>
                </div>
                <div>
                  <p className="eyebrow text-muted lg:sr-only">{t.cols.admitRate}</p>
                  <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
                    <span className="display num text-3xl">{pct(r.rate) ?? t.notPublished}</span>
                    {tier ? <span className="text-xs text-muted">{t.tiers[tier]}</span> : null}
                  </p>
                  {r.rate !== null ? (
                    <span aria-hidden="true" className="mt-2 block h-[3px] w-full max-w-40 bg-ink/15">
                      <span className="block h-[3px] bg-ink" style={{ width: `${Math.max(3, (r.rate / maxRate) * 100)}%` }} />
                    </span>
                  ) : null}
                </div>
                <Stat label={t.cols.sat} value={r.satLo !== null && r.satHi !== null ? `${r.satLo}–${r.satHi}` : null} np={t.notPublished} />
                <Stat label={t.cols.cost} value={usd(r.cost)} np={t.notPublished} />
                <Stat label={t.cols.net} value={usd(r.net)} np={t.notPublished} />
                <div className="col-span-2 flex items-center gap-2 lg:col-span-1 lg:justify-end">
                  <button
                    type="button"
                    aria-pressed={isSaved}
                    aria-label={(isSaved ? t.unsave : t.save).replace("{name}", r.shortName)}
                    onClick={() => toggleSaved(r.slug)}
                    className={`press inline-flex size-11 items-center justify-center rounded-card border ${isSaved ? "border-lamp text-lamp" : "border-ink/25 text-ink/80 hover:border-ink hover:text-ink"}`}
                  >
                    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4.5" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
                      <path d="M10 2.5l2.3 4.7 5.2.8-3.8 3.6.9 5.2L10 14.3l-4.6 2.5.9-5.2L2.5 8l5.2-.8z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-pressed={isPicked}
                    onClick={() => togglePicked(r.slug)}
                    className={chipClass(isPicked, "gap-2")}
                  >
                    <span className="sr-only">{r.shortName}: </span>
                    <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      {isPicked ? <path d="M2 6.5l2.6 2.6L10 3.6" /> : <path d="M6 1.5v9M1.5 6h9" />}
                    </svg>
                    {t.compareAdd}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        {shown.length > limit ? (
          <div className="mt-5 text-center">
            <button type="button" onClick={() => setLimit(shown.length)} className={buttonClass("ghost")}>
              {t.showAll.replace("{n}", String(shown.length))}
            </button>
          </div>
        ) : null}
        </>
      )}

      <p className="mt-5 max-w-[52ch] text-xs leading-relaxed text-muted">{t.tierNote}</p>
      <p role="status" className="sr-only">
        {notice}
      </p>

      {picked.length > 0 ? (
        <div className="no-print pointer-events-none sticky bottom-4 z-30 mt-8 flex justify-center">
          {/* The compare tray floats over the list as a plate of bone, so it cannot be mistaken for a row. */}
          <div className="on-light fade-up pointer-events-auto flex max-w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-card bg-ink px-5 py-3 text-paper shadow-[var(--shadow-lift)]">
            <span className="text-sm font-semibold">
              {picked
                .map((s) => rows.find((r) => r.slug === s)?.shortName)
                .filter(Boolean)
                .join(" · ")}
            </span>
            {notice ? <span className="text-xs text-paper/75">{notice}</span> : null}
            {picked.length >= 2 ? (
              <Link href={`${basePath}/compare?c=${picked.join(",")}`} className="press inline-flex min-h-10 items-center rounded-card bg-paper px-4 text-sm font-[650] text-ink hover:bg-card">
                {t.compareTray.replace("{n}", String(picked.length))}
              </Link>
            ) : (
              <span className="text-xs text-paper/75">{t.comparePick}</span>
            )}
            <button type="button" onClick={() => setPicked([])} className="min-h-10 text-sm text-paper/75 underline underline-offset-4 hover:text-paper">
              {t.compareClear}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Stat({ label, value, np }: { label: string; value: string | null; np: string }) {
  return (
    <div>
      <p className="eyebrow text-muted lg:sr-only">{label}</p>
      <p className={value ? "num mt-1 text-lg lg:mt-0" : "mt-1 text-sm text-muted lg:mt-0"}>{value ?? np}</p>
    </div>
  );
}
