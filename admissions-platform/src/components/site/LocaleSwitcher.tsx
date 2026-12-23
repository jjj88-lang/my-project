"use client";

import { usePathname } from "next/navigation";
import { localeMeta, locales, switchLocalePath, type Locale } from "@/i18n/config";

/**
 * Links to the same page in each language; remembers the choice in a cookie.
 *
 * Plain anchors on purpose. A language change replaces every string on the page, so a full load costs
 * little, and a router link would prefetch the other languages in the background. On a "not found"
 * page under a route with a fixed list of addresses (colleges, services, guides) that prefetch is
 * redirected to itself until the browser gives up.
 */
export function LocaleSwitcher({ current, label, tone = "light" }: { current: Locale; label: string; tone?: "dark" | "light" }) {
  const pathname = usePathname() || `/${current}`;
  const idle = tone === "dark" ? "text-muted hover:text-ink" : "text-muted hover:text-ink";
  const active = tone === "dark" ? "text-ink" : "text-ink";
  // The current language is marked with weight and an underline, not colour alone.
  return (
    <nav aria-label={label} className="flex items-center gap-1 text-sm">
      {locales.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 ? <span aria-hidden="true" className="mx-1 opacity-30">/</span> : null}
          <a
            href={switchLocalePath(pathname, l)}
            hrefLang={localeMeta[l].htmlLang}
            lang={localeMeta[l].htmlLang}
            aria-current={l === current ? "true" : undefined}
            onClick={() => {
              document.cookie = `locale=${l}; path=/; max-age=31536000; samesite=lax`;
            }}
            className={`inline-flex min-h-11 items-center px-1.5 ${l === current ? `${active} font-semibold underline decoration-lamp decoration-1 underline-offset-[6px]` : idle}`}
          >
            {localeMeta[l].short}
          </a>
        </span>
      ))}
    </nav>
  );
}
