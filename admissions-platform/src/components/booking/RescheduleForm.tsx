"use client";
import { useActionState } from "react";
import type { Dictionary } from "@/content/en";
import type { MentorSlots } from "@/server/booking";
import type { FormState } from "@/server/form";
import { rescheduleBooking } from "@/server/actions/booking";
import { keepValues } from "@/components/forms/ActionForm";
import { SlotPicker } from "./SlotPicker";

export function RescheduleForm({ mentors, app, locale, dateLocale, token }: { mentors: MentorSlots[]; app: Dictionary["app"]; locale: string; dateLocale: string; token: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(rescheduleBooking, { status: "idle" });
  return (
    <form action={action} onSubmit={keepValues(action)}>
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="locale" value={locale} />
      <SlotPicker mentors={mentors} t={app.book} dateLocale={dateLocale} allowMentorChoice={false} />
      {state.status === "error" ? (
        <p role="alert" className="mt-5 rounded-card border border-ink/40 bg-ink/[0.07] px-4 py-3 text-sm text-lamp">
          {(app.errors as Record<string, string>)[state.code ?? "generic"] ?? app.errors.generic}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="press mt-6 inline-flex min-h-12 items-center rounded-card border border-ink bg-ink px-6 font-[650] text-paper hover:border-lamp hover:bg-lamp disabled:opacity-60">
        {pending ? app.book.submitting : app.book.rescheduleSubmit}
      </button>
    </form>
  );
}
