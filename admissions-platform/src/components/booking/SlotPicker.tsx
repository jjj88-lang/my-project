"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { Dictionary } from "@/content/en";
import type { MentorSlots } from "@/server/booking";

type T = Dictionary["app"]["book"];
const noop = () => () => {};
const DEFAULT_TZ = "America/New_York";

function useBrowserTimeZone() {
  return useSyncExternalStore(
    noop,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || DEFAULT_TZ,
    () => DEFAULT_TZ,
  );
}
function useTimeZones(current: string) {
  return useSyncExternalStore(
    noop,
    () => zones(current),
    () => DEFAULT_TZ,
  );
}
let zoneCache: { key: string; value: string } | undefined;
function zones(current: string): string {
  if (zoneCache?.key === current) return zoneCache.value;
  let list: string[] = [];
  try {
    list = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone") ?? [];
  } catch {
    list = [];
  }
  if (!list.includes(current)) list = [current, ...list];
  zoneCache = { key: current, value: list.join("|") };
  return zoneCache.value;
}

export interface Picked {
  slot: string;
  mentorId: string;
  mentorName: string;
  timezone: string;
}

/** Day and time picker. Emits hidden inputs (slot, mentorId, timezone) for the surrounding form. */
export function SlotPicker({ mentors, t, dateLocale, initialMentor = "any", allowMentorChoice = true, onPick }: { mentors: MentorSlots[]; t: T; dateLocale: string; initialMentor?: string; allowMentorChoice?: boolean; onPick?: (p: Picked | null) => void }) {
  const detected = useBrowserTimeZone();
  const [tzChoice, setTzChoice] = useState<string | null>(null);
  const tz = tzChoice ?? detected;
  const zoneList = useTimeZones(tz).split("|");
  const [mentor, setMentor] = useState(mentors.some((m) => m.mentorId === initialMentor) ? initialMentor : "any");
  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);

  const { days, byDay, owner } = useMemo(() => {
    const pool = mentor === "any" ? mentors : mentors.filter((m) => m.mentorId === mentor);
    const owner = new Map<string, MentorSlots[]>();
    for (const m of pool) for (const s of m.slots) owner.set(s, [...(owner.get(s) ?? []), m]);
    const all = [...owner.keys()].sort();
    const key = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" });
    const byDay = new Map<string, string[]>();
    for (const s of all) {
      const k = key.format(new Date(s));
      byDay.set(k, [...(byDay.get(k) ?? []), s]);
    }
    return { days: [...byDay.keys()], byDay, owner };
  }, [mentors, mentor, tz]);

  const activeDay = day && byDay.has(day) ? day : (days[0] ?? null);
  const times = activeDay ? (byDay.get(activeDay) ?? []) : [];
  const dayFmt = new Intl.DateTimeFormat(dateLocale, { timeZone: tz, weekday: "short" });
  const dateFmt = new Intl.DateTimeFormat(dateLocale, { timeZone: tz, month: "short", day: "numeric" });
  const timeFmt = new Intl.DateTimeFormat(dateLocale, { timeZone: tz, hour: "numeric", minute: "2-digit" });
  const hourOf = (iso: string) => Number(new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", hourCycle: "h23" }).format(new Date(iso)));
  const groups: [string, string[]][] = [
    [t.morning, times.filter((s) => hourOf(s) < 12)],
    [t.afternoon, times.filter((s) => hourOf(s) >= 12 && hourOf(s) < 17)],
    [t.evening, times.filter((s) => hourOf(s) >= 17)],
  ];
  const activeSlot = slot && owner.has(slot) ? slot : null;
  // When "any founder" is chosen, spread bookings across whoever is free at that time.
  const candidates = activeSlot ? (owner.get(activeSlot) ?? []) : [];
  const chosen = candidates.length ? candidates[new Date(activeSlot as string).getUTCDate() % candidates.length] : null;

  const pick = (s: string | null) => {
    setSlot(s);
    const list = s ? (owner.get(s) ?? []) : [];
    const m = list.length ? list[new Date(s as string).getUTCDate() % list.length] : null;
    onPick?.(s && m ? { slot: s, mentorId: m.mentorId, mentorName: m.name, timezone: tz } : null);
  };
  const chip = (on: boolean) => `min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${on ? "border-pine-600 bg-pine-600 text-white" : "border-line bg-card hover:border-ink/50"}`;

  if (mentors.length === 0) return null;
  return (
    <div>
      <input type="hidden" name="slot" value={activeSlot ?? ""} />
      <input type="hidden" name="mentorId" value={chosen?.mentorId ?? ""} />
      <input type="hidden" name="timezone" value={tz} />
      {allowMentorChoice && mentors.length > 1 ? (
        <fieldset>
          <legend className="eyebrow text-pine-700">{t.step1}</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {[{ mentorId: "any", name: t.anyMentor }, ...mentors].map((m) => (
              <button
                key={m.mentorId}
                type="button"
                aria-pressed={mentor === m.mentorId}
                onClick={() => {
                  setMentor(m.mentorId);
                  pick(null);
                }}
                className={chip(mentor === m.mentorId)}
              >
                {m.name}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      <fieldset className="mt-8">
        <legend className="eyebrow text-pine-700">{t.step2}</legend>
        <label className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
          {t.timezone}
          <select
            value={tz}
            onChange={(e) => {
              setTzChoice(e.target.value);
              pick(null);
            }}
            className="h-9 max-w-full rounded-full border border-line bg-card px-3 text-ink"
          >
            {zoneList.map((z) => (
              <option key={z} value={z}>
                {z.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </label>
        <div className="relative -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-2" role="group" aria-label={t.step2}>
          {days.map((d) => {
            const first = new Date((byDay.get(d) as string[])[0]);
            const on = d === activeDay;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setDay(d);
                  pick(null);
                }}
                className={`flex min-w-[4.5rem] shrink-0 flex-col items-center rounded-2xl border px-3 py-2.5 transition-colors ${on ? "border-pine-600 bg-pine-600 text-white" : "border-line bg-card hover:border-ink/50"}`}
              >
                <span className="text-xs opacity-75">{dayFmt.format(first)}</span>
                <span className="mt-0.5 text-sm font-medium">{dateFmt.format(first)}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-5 space-y-5" aria-live="polite">
          {groups.map(([label, list]) =>
            list.length ? (
              <div key={label}>
                <p className="text-sm text-muted">{label}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {list.map((s) => (
                    <button key={s} type="button" aria-pressed={s === activeSlot} onClick={() => pick(s)} className={`num ${chip(s === activeSlot)}`}>
                      {timeFmt.format(new Date(s))}
                    </button>
                  ))}
                </div>
              </div>
            ) : null,
          )}
        </div>
      </fieldset>
    </div>
  );
}
