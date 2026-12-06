"use server";

/** Placeholder implementation replaced once the database layer is in place. */
export type FormState = { status: "idle" | "ok" | "error"; message?: string; fields?: Record<string, string> };

export async function subscribeNewsletter(_prev: FormState, _formData: FormData): Promise<FormState> {
  void _prev;
  void _formData;
  return { status: "error" };
}
