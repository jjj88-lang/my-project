import { cloneElement, useId, type ReactElement, type ReactNode } from "react";

export const inputClass = "mt-1 block h-11 w-full rounded-lg border border-line bg-card px-3 text-[0.95rem] outline-none focus-visible:border-ink";
export const areaClass = "mt-1 block min-h-28 w-full rounded-lg border border-line bg-card px-3 py-2.5 text-[0.95rem] leading-relaxed outline-none focus-visible:border-ink";
export const smallButton = "inline-flex min-h-10 items-center justify-center rounded-full bg-pine-600 px-4 text-sm font-medium text-white transition-colors hover:bg-pine-700";
export const quietButton = "inline-flex min-h-9 items-center justify-center rounded-full border border-line px-3 text-xs font-medium text-muted transition-colors hover:border-ink hover:text-ink";

export function Panel({ id, title, meta, children }: { id: string; title: string; meta?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-h`} id={id} className="scroll-mt-24 rounded-2xl border border-line bg-paper p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={`${id}-h`} className="text-lg font-semibold">
          {title}
        </h2>
        {meta ? <div className="num text-xs text-muted">{meta}</div> : null}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** A form that stays folded away until it is needed. Works without JavaScript. */
export function Disclosure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group mt-5 rounded-xl border border-dashed border-line open:border-solid open:bg-card">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-4 text-sm font-medium text-pine-700 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="inline-block transition-transform group-open:rotate-45">
          +
        </span>
        {label}
      </summary>
      <div className="px-4 pb-4 pt-1">{children}</div>
    </details>
  );
}

/** A label tied to exactly one control by id, so the control's accessible name is the label text and nothing else. */
export function Labeled({ label, children, className = "" }: { label: string; children: ReactElement<{ id?: string }>; className?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {cloneElement(children, { id })}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted">{children}</p>;
}

export function Pill({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "accent" | "leaf" }) {
  const tones = { plain: "border-line text-muted", accent: "border-sun-600/50 bg-sun-100 text-ink", leaf: "border-leaf/30 bg-leaf/10 text-leaf" } as const;
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export const day = (isoDate: string, dateLocale: string) => new Intl.DateTimeFormat(dateLocale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${isoDate}T00:00:00Z`));
export const moment = (d: Date, tz: string, dateLocale: string) => new Intl.DateTimeFormat(dateLocale, { dateStyle: "medium", timeStyle: "short", timeZone: tz }).format(d);
