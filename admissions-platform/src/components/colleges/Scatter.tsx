"use client";
import Link from "next/link";
import { useState } from "react";
import { pct, usd, type ExplorerLabels, type SlimCollege } from "./types";

// Two categorical series, validated for colour-vision separation on the paper surface.
// Two hues checked against the raised surface for contrast and for colour-blind separation (amber and blue stay apart under every simulation).
const SERIES = { private: "#cd8e37", public: "#5b97e3" } as const;
const W = 720;
const H = 420;
const M = { top: 16, right: 20, bottom: 48, left: 68 };

/** Admit rate against average net price. The list view is the equivalent table. */
export function Scatter({ rows, t, basePath }: { rows: SlimCollege[]; t: ExplorerLabels; basePath: string }) {
  const [active, setActive] = useState<string | null>(null);
  const pts = rows.filter((r) => r.rate !== null && r.net !== null) as (SlimCollege & { rate: number; net: number })[];
  const missing = rows.length - pts.length;
  const xMax = Math.max(0.1, Math.ceil(Math.max(...pts.map((p) => p.rate), 0.1) * 10) / 10);
  const yMax = Math.max(10000, Math.ceil(Math.max(...pts.map((p) => p.net), 10000) / 10000) * 10000);
  const x = (v: number) => M.left + (v / xMax) * (W - M.left - M.right);
  const y = (v: number) => H - M.bottom - (v / yMax) * (H - M.top - M.bottom);
  const xTicks = Array.from({ length: Math.round(xMax * 10) + 1 }, (_, i) => i / 10);
  const yTicks = Array.from({ length: yMax / 10000 + 1 }, (_, i) => i * 10000);
  const hit = pts.find((p) => p.slug === active);

  return (
    <figure className="rounded-card border border-line bg-card p-5 sm:p-7">
      <figcaption>
        <h2 className="text-xl font-[650]">{t.chartTitle}</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">{t.chartBody}</p>
        <ul className="mt-4 flex gap-5 text-sm">
          {(["private", "public"] as const).map((k) => (
            <li key={k} className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: SERIES[k] }} />
              {t.legend[k]}
            </li>
          ))}
        </ul>
      </figcaption>
      <div className="relative mt-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="group" aria-label={t.chartTitle}>
          {yTicks.map((v) => (
            <g key={`y${v}`}>
              <line x1={M.left} x2={W - M.right} y1={y(v)} y2={y(v)} stroke="#efe9dd" strokeOpacity={v === 0 ? 0.4 : 0.1} />
              <text x={M.left - 10} y={y(v) + 4} textAnchor="end" className="fill-muted text-[11px]">
                ${v / 1000}k
              </text>
            </g>
          ))}
          {xTicks.map((v) => (
            <text key={`x${v}`} x={x(v)} y={H - M.bottom + 20} textAnchor="middle" className="fill-muted text-[11px]">
              {Math.round(v * 100)}%
            </text>
          ))}
          <text x={(M.left + W - M.right) / 2} y={H - 8} textAnchor="middle" className="fill-ink/70 text-[12px]">
            {t.axisX} →
          </text>
          <text transform={`translate(16 ${(M.top + H - M.bottom) / 2}) rotate(-90)`} textAnchor="middle" className="fill-ink/70 text-[12px]">
            {t.axisY} →
          </text>
          {pts.map((p) => (
            <Link
              key={p.slug}
              href={`${basePath}/${p.slug}`}
              aria-label={`${p.name}: ${t.cols.admitRate} ${pct(p.rate)}, ${t.cols.net} ${usd(p.net)}`}
              onMouseEnter={() => setActive(p.slug)}
              onMouseLeave={() => setActive((a) => (a === p.slug ? null : a))}
              onFocus={() => setActive(p.slug)}
              onBlur={() => setActive((a) => (a === p.slug ? null : a))}
              className="outline-none"
            >
              {/* generous transparent hit area around an 8px mark */}
              <circle cx={x(p.rate)} cy={y(p.net)} r={14} fill="transparent" />
              <circle
                cx={x(p.rate)}
                cy={y(p.net)}
                r={active === p.slug ? 7 : 5}
                fill={SERIES[p.control]}
                stroke={active === p.slug ? "#efe9dd" : "#11161e"}
                strokeWidth={2}
                className="transition-[r] duration-150"
              />
            </Link>
          ))}
        </svg>
        {hit ? (
          <div
            role="status"
            className="pointer-events-none absolute z-10 w-max max-w-[15rem] -translate-x-1/2 -translate-y-full rounded-card bg-sage px-3 py-2 text-sm shadow-[var(--shadow-lift)]"
            style={{ left: `${Math.min(84, Math.max(16, (x(hit.rate) / W) * 100))}%`, top: `calc(${(y(hit.net) / H) * 100}% - 12px)` }}
          >
            <p className="flex items-center gap-2 font-medium">
              <span aria-hidden="true" className="h-0.5 w-3 rounded" style={{ background: SERIES[hit.control] }} />
              {hit.shortName}
            </p>
            <p className="mt-1 text-muted">
              <span className="num text-ink">{pct(hit.rate)}</span> {t.cols.admitRate.toLowerCase()}
            </p>
            <p className="text-muted">
              <span className="num text-ink">{usd(hit.net)}</span> {t.cols.net.toLowerCase()}
            </p>
          </div>
        ) : null}
      </div>
      {missing > 0 ? <p className="mt-2 text-xs text-muted">{t.notPlotted.replace("{n}", String(missing))}</p> : null}
    </figure>
  );
}
