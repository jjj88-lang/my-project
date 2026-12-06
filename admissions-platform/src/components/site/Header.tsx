import Link from "next/link";
import { brand } from "@/brand.config";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { AccountLink } from "./AccountLink";
import { Logo } from "./Logo";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { MobileNav } from "./MobileNav";

export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.site.nav;
  const primary = [
    { href: href(locale, "/services"), label: t.services },
    { href: href(locale, "/founders"), label: t.founders },
    { href: href(locale, "/colleges"), label: t.colleges },
    { href: href(locale, "/pricing"), label: t.pricing },
    { href: href(locale, "/resources"), label: t.resources },
    { href: href(locale, "/parents"), label: t.parents },
  ];
  const secondary = [
    { href: href(locale, "/students"), label: t.students },
    { href: href(locale, "/international"), label: t.international },
    { href: href(locale, "/methodology"), label: t.methodology },
    { href: href(locale, "/how-it-works"), label: t.howItWorks },
    { href: href(locale, "/tools"), label: t.tools },
    { href: href(locale, "/faq"), label: t.faq },
    { href: href(locale, "/contact"), label: t.contact },
  ];
  const signIn = { href: href(locale, "/login"), label: t.signIn };
  const dashboard = { href: href(locale, "/dashboard"), label: t.dashboard };
  return (
    <header className="on-dark sticky top-0 z-40 border-b border-white/10 bg-night/90 text-paper backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-paper focus:px-4 focus:py-2 focus:text-ink">
        {t.skip}
      </a>
      <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center justify-between gap-5 px-5 sm:px-8">
        <Link href={href(locale)} aria-label={`${brand.name}: ${t.home}`} className="shrink-0 text-white">
          <Logo />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-6 whitespace-nowrap text-[0.92rem] text-mist lg:flex">
          {primary.map((it) => (
            <Link key={it.href} href={it.href} className="py-2 transition-colors hover:text-white">
              {it.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4 whitespace-nowrap">
          <div className="hidden min-[1180px]:block">
            <LocaleSwitcher current={locale} label={t.language} />
          </div>
          <AccountLink signIn={signIn} dashboard={dashboard} className="hidden text-[0.92rem] text-mist hover:text-white lg:block" />
          <Link
            href={href(locale, "/book")}
            className="hidden min-h-10 items-center rounded-full bg-ember-600 px-4 text-sm font-medium text-white transition-colors hover:bg-ember-700 sm:inline-flex"
          >
            <span className="hidden md:max-lg:inline xl:inline">{t.book}</span>
            <span className="md:max-lg:hidden xl:hidden">{t.bookShort}</span>
          </Link>
          <MobileNav
            items={primary}
            secondary={secondary}
            account={{ signIn, dashboard }}
            cta={{ href: href(locale, "/book"), label: t.book }}
            labels={{ menu: t.menu, close: t.close }}
            footer={<LocaleSwitcher current={locale} label={t.language} />}
          />
        </div>
      </div>
    </header>
  );
}
