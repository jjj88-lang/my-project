import "server-only";
import { en, type Dictionary } from "@/content/en";
import type { Locale } from "./config";

export type { Dictionary };

export type DeepPartial<T> = T extends readonly (infer U)[]
  ? readonly DeepPartial<U>[]
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

/**
 * Translations are layered over English, so a key that has not been translated
 * yet falls back to the English text instead of breaking the page.
 * `npm run i18n:check` lists every key still falling back.
 */
function merge<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base;
  if (Array.isArray(base)) {
    if (!Array.isArray(over)) return base;
    // Arrays are translated as a whole; fall back item-by-item only when lengths match.
    if (over.length !== base.length) return over as T;
    return base.map((item, i) => merge(item, over[i])) as T;
  }
  if (typeof base === "object" && base !== null) {
    if (typeof over !== "object") return base;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const key of Object.keys(base as Record<string, unknown>)) {
      out[key] = merge((base as Record<string, unknown>)[key], (over as Record<string, unknown>)[key]);
    }
    return out as T;
  }
  return (typeof over === typeof base ? over : base) as T;
}

const loaders: Record<Locale, () => Promise<Dictionary>> = {
  en: async () => en,
  zh: async () => merge(en, (await import("@/content/zh")).zh),
  ko: async () => merge(en, (await import("@/content/ko")).ko),
};

const cache = new Map<Locale, Promise<Dictionary>>();

export function getDictionary(locale: Locale): Promise<Dictionary> {
  let hit = cache.get(locale);
  if (!hit) {
    hit = loaders[locale]();
    cache.set(locale, hit);
  }
  return hit;
}
