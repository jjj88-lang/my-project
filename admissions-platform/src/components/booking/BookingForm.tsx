"use client";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content/en";
import type { MentorSlots } from "@/server/booking";
import type { FormState } from "@/server/form";
import { bookConsultation } from "@/server/actions/booking";
import { keepValues } from "@/components/forms/ActionForm";
import { SlotPicker, type Picked } from "./SlotPicker";

type App = Dictionary["app"];
const input = "mt-2 block h-12 w-full rounded-card border border-line bg-card px-4 text-base text-ink outline-none transition-colors duration-150 hover:border-ink/40 focus-visible:border-ink aria-[invalid=true]:border-alert";

export function BookingForm({ mentors, app, locale, dateLocale, initialMentor, initialTopic = "unsure", kind, defaults, privacyHref, privacyLabel }: { mentors: MentorSlots[]; app: App; locale: string; dateLocale: string; initialMentor?: string; initialTopic?: string; kind: "intro" | "session"; defaults?: { name?: string; email?: string }; privacyHref: string; privacyLabel: string }) {
  const t = app.book;
  const [state, action, pending] = useActionState<FormState, FormData>(bookConsultation, { status: "idle" });
  const [picked, setPicked] = useState<Picked | null>(null);
  const [role, setRole] = useState<"parent" | "student">("parent");
  const resultRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.status !== "idle") resultRef.current?.focus();
  }, [state]);
  const err = (name: string) => {
    const code = state.fields?.[name];
    return code ? (
      <p id={`${name}-error`} className="mt-1.5 text-sm text-alert">
        {(app.errors as Record<string, string>)[code] ?? app.errors.required}
      </p>
    ) : null;
  };
  const aria = (name: string) => (state.fields?.[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {});

  if (state.status === "ok" && state.data) {
    const when = new Intl.DateTimeFormat(dateLocale, { dateStyle: "full", timeStyle: "short", timeZone: picked?.timezone }).format(new Date(state.data.startsAt));
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="rounded-card border border-leaf/50 p-6 outline-none sm:p-9">
        <h2 className="display text-5xl">{t.confirmedTitle}</h2>
        <p className="mt-3 text-muted">{t.confirmedBody.replace("{email}", state.data.email)}</p>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="eyebrow text-muted">{t.when}</dt>
            <dd className="mt-1 text-lg">{when}</dd>
            {picked ? <dd className="text-sm text-muted">{picked.timezone.replace(/_/g, " ")}</dd> : null}
          </div>
          <div>
            <dt className="eyebrow text-muted">{t.who}</dt>
            <dd className="mt-1 text-lg">{state.data.mentor}</dd>
          </div>
        </dl>
        <p className="mt-5 text-sm text-muted">{t.videoNote}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={`/api/bookings/${state.data.token}/ics`} className="press inline-flex min-h-12 items-center rounded-card border border-ink bg-ink px-5 font-[650] text-paper hover:border-lamp hover:bg-lamp">
            {t.addToCalendar}
          </a>
          <Link href={`/${locale}/book/manage/${state.data.token}`} className="press inline-flex min-h-12 items-center rounded-card border border-ink/30 px-5 font-[650] hover:border-ink">
            {t.manage}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={action} onSubmit={keepValues(action)} noValidate>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="kind" value={kind} />
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <SlotPicker mentors={mentors} t={t} dateLocale={dateLocale} initialMentor={initialMentor} onPick={setPicked} />

      <fieldset className="mt-10 border-t border-line pt-8">
        <legend className="kicker float-left mb-5 w-full">{t.step3}</legend>
        <div className="clear-both border-y border-line py-3.5" aria-live="polite">
          <span className="text-muted">{t.selected}: </span>
          {picked ? (
            <strong className="font-medium">
              {new Intl.DateTimeFormat(dateLocale, { dateStyle: "full", timeStyle: "short", timeZone: picked.timezone }).format(new Date(picked.slot))} · {t.with.replace("{name}", picked.mentorName)}
            </strong>
          ) : (
            <span>—</span>
          )}
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="text-sm font-semibold">{t.name}</label>
            <input id="name" name="name" autoComplete="name" required maxLength={120} defaultValue={defaults?.name} className={input} {...aria("name")} />
            {err("name")}
          </div>
          <div>
            <label htmlFor="email" className="text-sm font-semibold">{t.email}</label>
            <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} defaultValue={defaults?.email} className={input} {...aria("email")} />
            {err("email")}
          </div>
          <div>
            <label htmlFor="bookerRole" className="text-sm font-semibold">{t.iAm}</label>
            <select id="bookerRole" name="bookerRole" value={role} onChange={(e) => setRole(e.target.value as "parent" | "student")} className={input}>
              {Object.entries(t.roles).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="studentGrade" className="text-sm font-semibold">{t.grade}</label>
            <select id="studentGrade" name="studentGrade" defaultValue="11" className={input}>
              {Object.entries(t.grades).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="country" className="text-sm font-semibold">{t.country}</label>
            <input id="country" name="country" autoComplete="country-name" required maxLength={80} className={input} {...aria("country")} />
            {err("country")}
          </div>
          <div>
            <label htmlFor="language" className="text-sm font-semibold">{t.language}</label>
            <select id="language" name="language" defaultValue={locale === "ko" ? "ko" : "en"} aria-describedby="language-note" className={input}>
              {Object.entries(t.languages).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <p id="language-note" className="mt-1.5 text-xs text-muted">{t.languageNote}</p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="topic" className="text-sm font-semibold">{t.topic}</label>
            <select id="topic" name="topic" defaultValue={initialTopic} className={input}>
              <optgroup label={t.topicGroups.call}>
                {Object.entries(t.topics).filter(([k]) => !k.startsWith("lesson_")).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </optgroup>
              <optgroup label={t.topicGroups.lesson}>
                {Object.entries(t.topics).filter(([k]) => k.startsWith("lesson_")).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </optgroup>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="notes" className="text-sm font-semibold">
              {t.notes} <span className="font-normal text-muted">({app.form.optional})</span>
            </label>
            <textarea id="notes" name="notes" maxLength={1500} rows={3} className={`${input} h-auto py-3`} />
          </div>
        </div>
        <div className="mt-6 space-y-3">
          {role === "student" ? (
            <div>
              <label className="flex cursor-pointer gap-3 text-sm leading-relaxed">
                <input type="checkbox" name="studentAge" className="mt-0.5 size-5 shrink-0 accent-[#c8451f]" {...aria("studentAge")} />
                <span>{t.studentAge}</span>
              </label>
              {err("studentAge")}
            </div>
          ) : null}
          <div>
            <label className="flex cursor-pointer gap-3 text-sm leading-relaxed">
              <input type="checkbox" name="consent" className="mt-0.5 size-5 shrink-0 accent-[#c8451f]" {...aria("consent")} />
              <span>
                {t.consent}{" "}
                <Link href={privacyHref} className="underline underline-offset-2">{privacyLabel}</Link>
              </span>
            </label>
            {err("consent")}
          </div>
        </div>
      </fieldset>

      {state.status === "error" ? (
        <div ref={resultRef} tabIndex={-1} role="alert" className="mt-6 rounded-card border border-ink/40 bg-ink/[0.07] px-4 py-3 text-sm text-lamp outline-none">
          {(app.errors as Record<string, string>)[state.code ?? "generic"] ?? app.errors.generic}
        </div>
      ) : null}
      <button type="submit" disabled={pending} className="press mt-8 inline-flex min-h-[3.375rem] items-center justify-center rounded-card border border-ink bg-ink px-8 text-base font-[650] text-paper hover:border-lamp hover:bg-lamp disabled:pointer-events-none disabled:opacity-55">
        {pending ? t.submitting : t.submit}
      </button>
      <p className="mt-4 text-xs text-muted">{t.changeWindow}</p>
    </form>
  );
}
