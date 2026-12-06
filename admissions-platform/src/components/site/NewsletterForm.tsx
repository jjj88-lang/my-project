"use client";

import { useActionState } from "react";
import { keepValues } from "@/components/forms/ActionForm";
import { subscribeNewsletter } from "@/server/actions/public";
import type { FormState } from "@/server/form";
import type { Locale } from "@/i18n/config";

export function NewsletterForm({
  locale,
  labels,
}: {
  locale: Locale;
  labels: { placeholder: string; cta: string; consent: string; ok: string; error: string; sending: string; rate: string; invalid: string };
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(subscribeNewsletter, { status: "idle" });
  if (state.status === "ok") {
    return (
      <p role="status" className="mt-4 rounded-2xl border border-pine-600/20 bg-pine-50 px-4 py-3 text-sm text-pine-700">
        {labels.ok}
      </p>
    );
  }
  return (
    <form action={action} onSubmit={keepValues(action)} className="mt-4" noValidate>
      <input type="hidden" name="locale" value={locale} />
      {/* Honeypot: real visitors never see or fill this field. */}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="newsletter-email">
          Email
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={labels.placeholder}
          aria-describedby="newsletter-consent"
          aria-invalid={state.status === "error" ? true : undefined}
          className="min-h-11 w-full min-w-0 rounded-full border border-ink/20 bg-white px-4 text-[0.95rem] text-ink placeholder:text-muted/80"
        />
        <button type="submit" disabled={pending} className="min-h-11 shrink-0 rounded-full bg-pine-600 px-5 text-sm font-semibold text-white hover:bg-pine-700 disabled:opacity-60">
          {pending ? labels.sending : labels.cta}
        </button>
      </div>
      <p id="newsletter-consent" className="mt-2 text-xs text-muted">
        {labels.consent}
      </p>
      {state.status === "error" ? (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {state.code === "rate" ? labels.rate : state.fields?.email ? labels.invalid : labels.error}
        </p>
      ) : null}
    </form>
  );
}
