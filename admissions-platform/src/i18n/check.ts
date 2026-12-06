/** Structural comparison of a translation against the English source. Pure, so it runs in tests and in `npm run i18n:check`. */
export interface I18nReport {
  /** Keys with no translation yet: the page shows English for these. */
  missing: string[];
  /** Keys that exist in the translation but not in English (typos, stale keys). */
  extra: string[];
  /** Strings whose {placeholders} differ from English. */
  placeholders: string[];
  /** Lists whose length differs from English. */
  arrays: string[];
  /** Values that must stay identical (ids, slugs, URLs) but differ. */
  changedIds: string[];
  translated: number;
  total: number;
}

const PROTECTED = new Set(["slug", "id", "cat", "category", "kind", "style", "tone", "url", "key"]);
const tokens = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

export function compareDictionaries(base: unknown, over: unknown): I18nReport {
  const r: I18nReport = { missing: [], extra: [], placeholders: [], arrays: [], changedIds: [], translated: 0, total: 0 };
  walk(base, over, "", r);
  return r;
}

function walk(base: unknown, over: unknown, path: string, r: I18nReport): void {
  const key = path.split(".").pop() ?? "";
  if (Array.isArray(base)) {
    if (over === undefined) return void count(base, path, r);
    if (!Array.isArray(over) || over.length !== base.length) return void r.arrays.push(path);
    base.forEach((item, i) => walk(item, over[i], `${path}[${i}]`, r));
    return;
  }
  if (typeof base === "object" && base !== null) {
    if (over === undefined) return void count(base, path, r);
    const b = base as Record<string, unknown>;
    const o = (typeof over === "object" && over !== null ? over : {}) as Record<string, unknown>;
    for (const k of Object.keys(o)) if (!(k in b)) r.extra.push(path ? `${path}.${k}` : k);
    for (const k of Object.keys(b)) walk(b[k], o[k], path ? `${path}.${k}` : k, r);
    return;
  }
  r.total += 1;
  if (over === undefined) return void r.missing.push(path);
  r.translated += 1;
  // Identifiers and every number must be carried over unchanged. A key such as "kind" is an
  // identifier only when its English value looks like one ("faq", "check"), not when it is a label ("Type").
  const idLike = typeof base === "string" && (/^[a-z0-9_-]+$/.test(base) || /^https?:\/\//.test(base));
  if (typeof base !== "string" || (PROTECTED.has(key.replace(/\[\d+\]$/, "")) && idLike)) {
    if (over !== base) r.changedIds.push(path);
    return;
  }
  if (typeof base === "string" && typeof over === "string" && tokens(base) !== tokens(over)) r.placeholders.push(path);
}

function count(node: unknown, path: string, r: I18nReport): void {
  if (Array.isArray(node)) return node.forEach((item, i) => count(item, `${path}[${i}]`, r));
  if (typeof node === "object" && node !== null) return Object.entries(node).forEach(([k, v]) => count(v, path ? `${path}.${k}` : k, r));
  r.total += 1;
  r.missing.push(path);
}
