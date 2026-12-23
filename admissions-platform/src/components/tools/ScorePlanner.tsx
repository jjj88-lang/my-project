"use client";
import { useState } from "react";
import type { Dictionary } from "@/content/en";
import { useLocalStore } from "@/lib/local-store";
import type { SlimCollege } from "@/components/colleges/types";

type T = Dictionary["tools"]["score"];
const EMPTY: string[] = [];

export function ScorePlanner({ t, rows, year }: { t: T; rows: SlimCollege[]; year: string }) {
  const [test, setTest] = useState<"sat" | "act">("sat");
  const [raw, setRaw] = useState("");
  const [picked, setPicked] = useLocalStore<string[]>("trailmark.scoreColleges", EMPTY);
  const limits = test === "sat" ? { min: 400, max: 1600, step: 10 } : { min: 1, max: 36, step: 1 };
  const score = raw === "" ? null : Number(raw);
  const valid = score !== null && Number.isFinite(score) && score >= limits.min && score <= limits.max;
  const chosen = picked.map((s) => rows.find((r) => r.slug === s)).filter((r): r is SlimCollege => Boolean(r));
  const rangeOf = (r: SlimCollege) => (test === "sat" ? (r.satLo !== null && r.satHi !== null ? { lo: r.satLo, hi: r.satHi } : null) : r.act25 !== null && r.act75 !== null ? { lo: r.act25, hi: r.act75 } : null);
  const ranges = chosen.map(rangeOf).filter((x): x is { lo: number; hi: number } => x !== null);
  const field = "h-11 rounded-card border border-line bg-card px-4 text-[0.95rem]";
  const pos = (v: number) => ((v - limits.min) / (limits.max - limits.min)) * 100;

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="eyebrow text-muted">{t.test}</span>
          <select
            value={test}
            onChange={(e) => {
              setTest(e.target.value as "sat" | "act");
              setRaw("");
            }}
            className={`${field} mt-2 w-full`}
          >
            <option value="sat">{t.sat}</option>
            <option value="act">{t.act}</option>
          </select>
        </label>
        <label className="block">
          <span className="eyebrow text-muted">{t.current}</span>
          <input type="number" inputMode="numeric" min={limits.min} max={limits.max} step={limits.step} value={raw} onChange={(e) => setRaw(e.target.value)} className={`${field} num mt-2 w-full`} />
        </label>
        <label className="block">
          <span className="eyebrow text-muted">{t.addCollege}</span>
          <select
            value=""
            onChange={(e) => {
              const v = e.target.value;
              if (v) setPicked((p) => (p.includes(v) ? p : [...p, v]));
            }}
            className={`${field} mt-2 w-full`}
          >
            <option value="">{t.choose}</option>
            {[...rows].sort((a, b) => a.shortName.localeCompare(b.shortName)).filter((r) => !picked.includes(r.slug)).map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.shortName}
              </option>
            ))}
          </select>
        </label>
      </div>

      {chosen.length === 0 ? (
        <p className="mt-8 rounded-card border border-dashed border-line p-10 text-center text-muted">{t.empty}</p>
      ) : (
        <ul className="mt-8 divide-y divide-line rounded-card border border-line bg-card">
          {chosen.map((r) => {
            const range = rangeOf(r);
            const status = !range || !valid ? null : score < range.lo ? "below" : score > range.hi ? "above" : "within";
            return (
              <li key={r.slug} className="grid gap-4 p-5 sm:p-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)_minmax(0,1.5fr)_auto] lg:items-center">
                <h2 className="text-lg font-medium">{r.shortName}</h2>
                {range ? (
                  <div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted">{t.range}</span>
                      <span className="num">
                        {range.lo}–{range.hi}
                      </span>
                    </div>
                    <div className="relative mt-2 h-2 rounded-card bg-ink/10" aria-hidden="true">
                      <span className="absolute inset-y-0 rounded-card bg-ink/80" style={{ left: `${pos(range.lo)}%`, width: `${Math.max(1.5, pos(range.hi) - pos(range.lo))}%` }} />
                      {valid ? <span className="absolute -top-1.5 h-5 w-1 -translate-x-1/2 rounded bg-ink ring-2 ring-card" style={{ left: `${pos(score)}%` }} /> : null}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted">{t.noRange}</p>
                )}
                <p className="text-sm">
                  {status ? <strong className="font-medium">{t[status]}</strong> : null}
                  {status === "below" && range && score !== null ? <span className="block text-muted">{t.toLower.replace("{n}", String(range.lo - score))}</span> : null}
                  {status === "within" && range && score !== null && range.hi > score ? <span className="block text-muted">{t.toUpper.replace("{n}", String(range.hi - score))}</span> : null}
                </p>
                <button type="button" aria-label={t.remove.replace("{name}", r.shortName)} onClick={() => setPicked((p) => p.filter((s) => s !== r.slug))} className="press inline-flex size-9 items-center justify-center rounded-full border border-line text-muted hover:border-ink/50 hover:text-ink">
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {ranges.length > 0 ? (
        <div className="mt-6 rounded-card border border-line bg-paper-2 p-6" aria-live="polite">
          <h2 className="text-lg font-semibold">{t.targetTitle}</h2>
          <p className="mt-2">
            {t.targetBody.replace("{lo}", String(Math.max(...ranges.map((x) => x.lo)))).replace("{hi}", String(Math.max(...ranges.map((x) => x.hi))))}
          </p>
        </div>
      ) : null}

      <ul className="mt-6 max-w-3xl space-y-2 text-sm leading-relaxed text-muted">
        {t.notes.map((n) => (
          <li key={n.slice(0, 24)}>{n.replace("{year}", year)}</li>
        ))}
      </ul>
    </div>
  );
}
