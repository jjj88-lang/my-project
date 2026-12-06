"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localeMeta, locales, switchLocalePath, type Locale } from "@/i18n/config";

/** Links to the same page in each language; remembers the choice in a cookie. */
export function LocaleSwitcher({ current, label, tone = "dark" }: { current: Locale; label: string; tone?: "dark" | "light" }) {
  const pathname = usePathname() || `/${current}`;
  const idle = tone === "dark" ? "text-mist hover:text-white" : "text-muted hover:text-ink";
  const active = tone === "dark" ? "text-white" : "text-ink";
  return (
    <nav aria-label={label} className="flex items-center gap-1 text-sm">
      {locales.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 ? <span aria-hidden="true" className="mx-1 opacity-30">/</span> : null}
          <Link
            href={switchLocalePath(pathname, l)}
            hrefLang={localeMeta[l].htmlLang}
            lang={localeMeta[l].htmlLang}
            aria-current={l === current ? "true" : undefined}
            onClick={() => {
              document.cookie = `locale=${l}; path=/; max-age=31536000; samesite=lax`;
            }}
            className={`rounded px-1 py-1 ${l === current ? `${active} font-medium` : idle}`}
          >
            {localeMeta[l].short}
          </Link>
        </span>
      ))}
    </nav>
  );
}
