import "server-only";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, href, hreflangAlternates, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { Dictionary } from "@/content/en";

export type LocaleParams = { params: Promise<{ locale: string }> };

/** Resolve and validate the locale segment, then load its dictionary. */
export async function loadLocale(params: Promise<{ locale: string }>): Promise<{ locale: Locale; dict: Dictionary }> {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return { locale, dict: await getDictionary(locale) };
}

/** Per-page metadata with canonical URL and hreflang alternates. */
export function pageMeta(locale: Locale, path: string, title: string, description?: string, extra: Metadata = {}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: href(locale, path), languages: hreflangAlternates(path) },
    openGraph: { title, description, url: href(locale, path) },
    ...extra,
  };
}

export function jsonLd(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
