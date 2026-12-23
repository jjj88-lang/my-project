"use client";
import { useState } from "react";
import type { Dictionary } from "@/content/en";
import { useLocalStore } from "@/lib/local-store";
import { Out } from "@/components/ui/primitives";

type T = Dictionary["tools"]["checklist"];
interface Entry {
  id: string;
  name: string;
  url: string | null;
  deadline: string;
  notes: string;
  done: string[];
}
const EMPTY: Entry[] = [];

export function Checklist({ t, options }: { t: T; options: { slug: string; name: string; url: string | null }[] }) {
  const [entries, setEntries] = useLocalStore<Entry[]>("trailmark.checklist", EMPTY);
  const [custom, setCustom] = useState("");
  const keys = Object.keys(t.items) as (keyof T["items"])[];
  const add = (name: string, url: string | null, id: string) => {
    if (!name.trim() || entries.some((e) => e.id === id)) return;
    setEntries((prev) => [...prev, { id, name: name.trim(), url, deadline: "", notes: "", done: [] }]);
  };
  const patch = (id: string, change: Partial<Entry>) => setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...change } : e)));
  const field = "h-11 rounded-card border border-line bg-card px-4 text-[0.95rem]";

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block min-w-0">
          <span className="eyebrow text-muted">{t.addCollege}</span>
          <select
            value=""
            onChange={(e) => {
              const o = options.find((x) => x.slug === e.target.value);
              if (o) add(o.name, o.url, o.slug);
            }}
            className={`${field} mt-2 w-full`}
          >
            <option value="">{t.choose}</option>
            {options.filter((o) => !entries.some((e) => e.id === o.slug)).map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <form
          className="block"
          onSubmit={(e) => {
            e.preventDefault();
            add(custom, null, `custom-${custom.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}`);
            setCustom("");
          }}
        >
          <label htmlFor="custom-college" className="eyebrow text-muted">
            {t.custom}
          </label>
          <div className="mt-2 flex gap-2">
            <input id="custom-college" value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={80} className={`${field} min-w-0 flex-1`} />
            <button type="submit" className="press min-h-11 rounded-card border border-ink bg-ink px-5 text-sm font-[650] text-paper hover:border-lamp hover:bg-lamp">
              {t.add}
            </button>
          </div>
        </form>
      </div>

      {entries.length === 0 ? (
        <p className="mt-8 rounded-card border border-dashed border-line p-10 text-center text-muted">{t.empty}</p>
      ) : (
        <ul className="mt-8 grid gap-6 lg:grid-cols-2">
          {entries.map((e) => (
            <li key={e.id} className="rounded-card border border-line bg-card p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-medium">{e.name}</h2>
                  <p className="num mt-1 text-xs text-muted">{t.progress.replace("{done}", String(e.done.length)).replace("{total}", String(keys.length))}</p>
                </div>
                <button type="button" aria-label={t.remove.replace("{name}", e.name)} onClick={() => setEntries((prev) => prev.filter((x) => x.id !== e.id))} className="press inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line text-muted hover:border-ink/50 hover:text-ink">
                  ×
                </button>
              </div>
              <div className="mt-3 h-1.5 rounded-card bg-ink/10" aria-hidden="true">
                <div className="h-1.5 rounded-card bg-ink transition-[width] duration-300" style={{ width: `${(e.done.length / keys.length) * 100}%` }} />
              </div>
              <label className="mt-5 block text-sm">
                <span className="text-muted">{t.deadline}</span>
                <input type="date" value={e.deadline} onChange={(ev) => patch(e.id, { deadline: ev.target.value })} className="mt-1 block h-10 w-full rounded-card border border-line bg-paper px-3" />
              </label>
              {e.url ? (
                <a href={e.url} target="_blank" rel="noopener noreferrer" className="link-underline mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-lamp">
                  {t.officialSite} <Out />
                </a>
              ) : null}
              <ul className="mt-4 space-y-2.5">
                {keys.map((k) => (
                  <li key={k}>
                    <label className="flex cursor-pointer gap-3">
                      <input
                        type="checkbox"
                        checked={e.done.includes(k)}
                        onChange={() => patch(e.id, { done: e.done.includes(k) ? e.done.filter((x) => x !== k) : [...e.done, k] })}
                        className="mt-1 size-4.5 shrink-0 accent-[#c8451f]"
                      />
                      <span className={e.done.includes(k) ? "text-muted line-through" : ""}>{t.items[k]}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <label className="mt-5 block text-sm">
                <span className="text-muted">{t.notes}</span>
                <textarea value={e.notes} onChange={(ev) => patch(e.id, { notes: ev.target.value })} rows={2} maxLength={500} className="mt-1 block w-full rounded-card border border-line bg-paper p-3" />
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
