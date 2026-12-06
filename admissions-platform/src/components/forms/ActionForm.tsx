"use client";
import { createContext, startTransition, useActionState, useContext, useEffect, useRef, type ComponentProps, type FormEvent, type ReactNode } from "react";
import type { FormState } from "@/server/form";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;
const Ctx = createContext<{ state: FormState; errors: Record<string, string>; pending: boolean }>({ state: { status: "idle" }, errors: {}, pending: false });

/**
 * A form wired to a server action, with localized errors announced to screen
 * readers. `errors` maps error codes to text in the visitor's language.
 */
export function ActionForm({
  action,
  errors,
  success,
  children,
  className = "",
  hidden,
}: {
  action: Action;
  errors: Record<string, string>;
  /** Shown instead of the form once it succeeds. */
  success?: ReactNode;
  children: ReactNode;
  className?: string;
  hidden?: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, { status: "idle" });
  const alertRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.status !== "idle") alertRef.current?.focus();
  }, [state]);

  if (state.status === "ok" && success) {
    return (
      <div ref={alertRef} tabIndex={-1} role="status" className="rounded-2xl border border-leaf/30 bg-leaf/10 p-6 text-ink outline-none">
        {success}
      </div>
    );
  }
  return (
    <Ctx.Provider value={{ state, errors, pending }}>
      <form action={formAction} onSubmit={keepValues(formAction)} className={className} noValidate>
        {hidden ? Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />) : null}
        {/* Honeypot: hidden from people, tempting to bots. */}
        <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        {children}
        {state.status === "error" ? (
          <div ref={alertRef} tabIndex={-1} role="alert" className="mt-5 rounded-xl border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-ember-700 outline-none">
            {errors[state.code ?? "generic"] ?? errors.generic}
          </div>
        ) : null}
      </form>
    </Ctx.Provider>
  );
}

/**
 * React clears a form after its action runs, which would wipe everything a
 * visitor typed whenever the server reports a mistake. Submitting through this
 * handler keeps their input in place. Without JavaScript the plain `action`
 * still works.
 */
export function keepValues(formAction: (formData: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(event.currentTarget, submitter);
    startTransition(() => formAction(data));
  };
}

const control = "mt-1.5 block w-full rounded-xl border bg-card px-4 text-[0.95rem] outline-none transition-colors focus-visible:border-ink";

export function Field({
  label,
  name,
  help,
  optional,
  as = "input",
  children,
  className = "",
  ...props
}: {
  label: string;
  name: string;
  help?: string;
  optional?: string;
  as?: "input" | "textarea" | "select";
  children?: ReactNode;
  className?: string;
} & Omit<ComponentProps<"input"> & ComponentProps<"textarea"> & ComponentProps<"select">, "name" | "className" | "children">) {
  const { state, errors } = useContext(Ctx);
  const code = state.fields?.[name];
  const error = code ? (errors[code] ?? errors.required) : undefined;
  const describedBy = [help ? `${name}-help` : null, error ? `${name}-error` : null].filter(Boolean).join(" ") || undefined;
  const shared = { id: name, name, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy, className: `${control} ${error ? "border-ember-600" : "border-line"} ${as === "textarea" ? "min-h-32 py-3" : "h-12"}` } as const;
  return (
    <div className={className}>
      <label htmlFor={name} className="text-sm font-medium">
        {label}
        {optional ? <span className="ml-1.5 font-normal text-muted">({optional})</span> : null}
      </label>
      {as === "textarea" ? (
        <textarea {...(props as ComponentProps<"textarea">)} {...shared} />
      ) : as === "select" ? (
        <select {...(props as ComponentProps<"select">)} {...shared}>
          {children}
        </select>
      ) : (
        <input {...(props as ComponentProps<"input">)} {...shared} />
      )}
      {help ? (
        <p id={`${name}-help`} className="mt-1.5 text-xs leading-relaxed text-muted">
          {help}
        </p>
      ) : null}
      {error ? (
        <p id={`${name}-error`} className="mt-1.5 text-sm text-ember-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Checkbox({ name, children }: { name: string; children: ReactNode }) {
  const { state, errors } = useContext(Ctx);
  const code = state.fields?.[name];
  return (
    <div>
      <label className="flex cursor-pointer gap-3 text-sm leading-relaxed">
        <input type="checkbox" name={name} aria-invalid={code ? true : undefined} aria-describedby={code ? `${name}-error` : undefined} className="mt-0.5 size-5 shrink-0 accent-[#c8451f]" />
        <span>{children}</span>
      </label>
      {code ? (
        <p id={`${name}-error`} className="mt-1.5 text-sm text-ember-700">
          {errors[code] ?? errors.consent}
        </p>
      ) : null}
    </div>
  );
}

export function Submit({ children, pendingLabel, className = "" }: { children: ReactNode; pendingLabel: string; className?: string }) {
  const { pending } = useContext(Ctx);
  return (
    <button type="submit" disabled={pending} className={`inline-flex min-h-12 items-center justify-center rounded-full bg-ember-600 px-7 font-medium text-white transition-colors hover:bg-ember-700 disabled:opacity-60 ${className}`}>
      {pending ? pendingLabel : children}
    </button>
  );
}
