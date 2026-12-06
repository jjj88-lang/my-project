import Link from "next/link";
import { founders } from "@/data/founders";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { AccountLink } from "./AccountLink";
import { ContactMenu } from "./ContactMenu";
import { Logo } from "./Logo";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { MobileNav } from "./MobileNav";
import { Island } from "./Island";

export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.site.nav;
  const c = dict.site.contact;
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
  const people = founders.map((f) => ({ name: f.name, ...f.contact }));
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 text-ink backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        {t.skip}
      </a>
      <div className="mx-auto flex h-[4.5rem] w-full max-w-[1400px] items-center justify-between gap-5 px-5 sm:px-8">
        <Link href={href(locale)} className="shrink-0">
          <Logo />
          <span className="sr-only">: {t.home}</span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 whitespace-nowrap text-[0.94rem] font-medium text-ink/75 lg:flex">
          {primary.map((it) => (
            <Link key={it.href} href={it.href} className="rounded-full px-3 py-2 transition-colors hover:bg-paper-2 hover:text-ink">
              {it.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3 whitespace-nowrap">
          <div className="hidden min-[1280px]:block">
            <LocaleSwitcher current={locale} label={t.language} />
          </div>
          <AccountLink signIn={signIn} dashboard={dashboard} className="hidden rounded-full px-2 py-2 text-[0.94rem] font-medium text-ink/75 hover:text-ink lg:block" />
          <div className="hidden md:block">
            <Island
              name="ContactMenu"
              component={ContactMenu}
              props={{
                people,
                labels: { open: t.contact, title: c.title, body: c.body, call: c.call, email: c.email, form: c.form, book: t.bookShort },
                links: { contact: href(locale, "/contact"), book: href(locale, "/book") },
              }}
            />
          </div>
          <Link
            href={href(locale, "/book")}
            className="hidden min-h-10 items-center rounded-full bg-sun px-4 text-sm font-semibold text-ink transition-colors hover:bg-sun-600 sm:inline-flex"
          >
            <span className="hidden md:max-lg:inline min-[1380px]:inline">{t.book}</span>
            <span className="md:max-lg:hidden min-[1380px]:hidden">{t.bookShort}</span>
          </Link>
          <Island
            name="MobileNav"
            component={MobileNav}
            props={{
              items: primary,
              secondary,
              account: { signIn, dashboard },
              cta: { href: href(locale, "/book"), label: t.book },
              labels: { menu: t.menu, close: t.close },
              contact: { title: c.title, people, call: c.call, email: c.email },
            }}
            extra={{ footer: <LocaleSwitcher current={locale} label={t.language} /> }}
          />
        </div>
      </div>
    </header>
  );
}
