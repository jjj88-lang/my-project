export const locales = ["en", "zh", "ko"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeMeta: Record<Locale, { label: string; short: string; htmlLang: string; og: string; dateLocale: string }> = {
  en: { label: "English", short: "EN", htmlLang: "en", og: "en_US", dateLocale: "en-US" },
  zh: { label: "简体中文", short: "中文", htmlLang: "zh-Hans", og: "zh_CN", dateLocale: "zh-CN" },
  ko: { label: "한국어", short: "한국어", htmlLang: "ko", og: "ko_KR", dateLocale: "ko-KR" },
};

/**
 * Translation review status, shown in docs/LOCALIZATION.md and (for non-reviewed
 * locales) as a short notice in the site footer. Change to "reviewed" only after
 * a fluent reviewer has signed off.
 */
export const translationStatus: Record<Locale, "source" | "machine-draft" | "reviewed"> = {
  en: "source",
  zh: "machine-draft",
  ko: "machine-draft",
};

export const hasLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

/** Prefix an internal path with the locale: href("zh", "/pricing") → "/zh/pricing". */
export function href(locale: Locale, path = "/"): string {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean}`;
}

/** Swap the locale segment of a pathname, keeping the rest of the path. */
export function switchLocalePath(pathname: string, to: Locale): string {
  const parts = pathname.split("/");
  if (parts.length > 1 && hasLocale(parts[1])) {
    parts[1] = to;
    return parts.join("/") || `/${to}`;
  }
  return `/${to}${pathname === "/" ? "" : pathname}`;
}

export function hreflangAlternates(path = "/"): Record<string, string> {
  const out: Record<string, string> = {};
  for (const l of locales) out[localeMeta[l].htmlLang] = href(l, path);
  out["x-default"] = href(defaultLocale, path);
  return out;
}
