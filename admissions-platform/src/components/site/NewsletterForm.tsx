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
      <p role="status" className="mt-4 rounded-card border border-leaf/40 px-4 py-3 text-sm text-leaf">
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
          className="min-h-12 w-full min-w-0 rounded-card border border-ink/30 bg-card px-4 text-base text-ink outline-none transition-colors duration-150 hover:border-ink/50 focus-visible:border-ink"
        />
        <button type="submit" disabled={pending} className="press min-h-12 shrink-0 rounded-card border border-ink/30 px-5 text-sm font-[650] text-ink hover:border-ink disabled:opacity-55">
          {pending ? labels.sending : labels.cta}
        </button>
      </div>
      <p id="newsletter-consent" className="mt-2 text-xs text-muted">
        {labels.consent}
      </p>
      {state.status === "error" ? (
        <p role="alert" className="mt-2 text-sm text-alert">
          {state.code === "rate" ? labels.rate : state.fields?.email ? labels.invalid : labels.error}
        </p>
      ) : null}
    </form>
  );
}
