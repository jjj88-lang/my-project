import { z } from "zod";

/** Result of a form submission. `code` and field values are keys into dict.app.errors, so messages are localized on the client. */
export type FormState = {
  status: "idle" | "ok" | "error";
  code?: string;
  fields?: Record<string, string>;
  /** Extra data for a success screen (never secrets). */
  data?: Record<string, string>;
};

export const idle: FormState = { status: "idle" };
export const ok = (data?: Record<string, string>): FormState => ({ status: "ok", data });
export const fail = (code = "generic", fields?: Record<string, string>): FormState => ({ status: "error", code, fields });

/** Validate FormData against a zod schema; error codes come from each rule's message. */
export function parseForm<T extends z.ZodType>(schema: T, formData: FormData): { data: z.infer<T> } | { error: FormState } {
  const raw: Record<string, FormDataEntryValue> = {};
  for (const [k, v] of formData.entries()) if (!k.startsWith("$")) raw[k] = v;
  const res = schema.safeParse(raw);
  if (res.success) return { data: res.data };
  const fields: Record<string, string> = {};
  for (const issue of res.error.issues) {
    const key = String(issue.path[0] ?? "form");
    fields[key] ??= /^[a-z_0-9]+$/.test(issue.message) ? issue.message : "required";
  }
  return { error: fail("validation", fields) };
}

export const zText = (max: number, min = 1) => z.string().trim().min(min, "required").max(max, "too_long");
export const zOptional = (max: number) => z.string().trim().max(max, "too_long").optional().transform((v) => (v ? v : undefined));
export const zEmail = z.string().trim().toLowerCase().min(1, "required").max(254, "too_long").email("email");
export const zLocale = z.enum(["en", "zh", "ko"]).catch("en");
export const zChecked = z.literal("on", { error: "consent" });
/** A honeypot field real people never fill in. */
export const isBot = (formData: FormData) => Boolean(formData.get("company"));
