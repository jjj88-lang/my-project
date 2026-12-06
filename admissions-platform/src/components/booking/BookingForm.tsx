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
const input = "mt-1.5 block h-12 w-full rounded-xl border border-line bg-card px-4 text-[0.95rem] outline-none focus-visible:border-ink";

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
      <p id={`${name}-error`} className="mt-1.5 text-sm text-pine-700">
        {(app.errors as Record<string, string>)[code] ?? app.errors.required}
      </p>
    ) : null;
  };
  const aria = (name: string) => (state.fields?.[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {});

  if (state.status === "ok" && state.data) {
    const when = new Intl.DateTimeFormat(dateLocale, { dateStyle: "full", timeStyle: "short", timeZone: picked?.timezone }).format(new Date(state.data.startsAt));
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="rounded-2xl border border-leaf/30 bg-leaf/10 p-8 outline-none">
        <h2 className="display text-4xl">{t.confirmedTitle}</h2>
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
          <a href={`/api/bookings/${state.data.token}/ics`} className="inline-flex min-h-11 items-center rounded-full bg-pine-600 px-5 font-medium text-white hover:bg-pine-700">
            {t.addToCalendar}
          </a>
          <Link href={`/${locale}/book/manage/${state.data.token}`} className="inline-flex min-h-11 items-center rounded-full border border-ink/25 px-5 font-medium hover:border-ink">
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
        <legend className="eyebrow float-left mb-5 w-full text-pine-700">{t.step3}</legend>
        <div className="clear-both rounded-xl border border-line bg-paper-2 px-4 py-3 text-sm" aria-live="polite">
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
            <label htmlFor="name" className="text-sm font-medium">{t.name}</label>
            <input id="name" name="name" autoComplete="name" required maxLength={120} defaultValue={defaults?.name} className={input} {...aria("name")} />
            {err("name")}
          </div>
          <div>
            <label htmlFor="email" className="text-sm font-medium">{t.email}</label>
            <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} defaultValue={defaults?.email} className={input} {...aria("email")} />
            {err("email")}
          </div>
          <div>
            <label htmlFor="bookerRole" className="text-sm font-medium">{t.iAm}</label>
            <select id="bookerRole" name="bookerRole" value={role} onChange={(e) => setRole(e.target.value as "parent" | "student")} className={input}>
              {Object.entries(t.roles).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="studentGrade" className="text-sm font-medium">{t.grade}</label>
            <select id="studentGrade" name="studentGrade" defaultValue="11" className={input}>
              {Object.entries(t.grades).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="country" className="text-sm font-medium">{t.country}</label>
            <input id="country" name="country" autoComplete="country-name" required maxLength={80} className={input} {...aria("country")} />
            {err("country")}
          </div>
          <div>
            <label htmlFor="language" className="text-sm font-medium">{t.language}</label>
            <select id="language" name="language" defaultValue={locale === "ko" ? "ko" : "en"} aria-describedby="language-note" className={input}>
              {Object.entries(t.languages).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <p id="language-note" className="mt-1.5 text-xs text-muted">{t.languageNote}</p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="topic" className="text-sm font-medium">{t.topic}</label>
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
            <label htmlFor="notes" className="text-sm font-medium">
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
        <div ref={resultRef} tabIndex={-1} role="alert" className="mt-6 rounded-xl border border-pine-600/40 bg-pine-600/10 px-4 py-3 text-sm text-pine-700 outline-none">
          {(app.errors as Record<string, string>)[state.code ?? "generic"] ?? app.errors.generic}
        </div>
      ) : null}
      <button type="submit" disabled={pending} className="mt-7 inline-flex min-h-13 items-center justify-center rounded-full bg-pine-600 px-8 text-base font-medium text-white hover:bg-pine-700 disabled:opacity-60">
        {pending ? t.submitting : t.submit}
      </button>
      <p className="mt-4 text-xs text-muted">{t.changeWindow}</p>
    </form>
  );
}
