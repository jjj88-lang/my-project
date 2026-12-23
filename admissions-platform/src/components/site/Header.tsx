import Link from "next/link";
import { founders } from "@/data/founders";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { buttonClass } from "@/components/ui/primitives";
import { AccountLink } from "./AccountLink";
import { ContactMenu } from "./ContactMenu";
import { Logo } from "./Logo";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { brand } from "@/brand.config";
import { MobileNav } from "./MobileNav";
import { NavLinks } from "./NavLinks";
import { Island } from "./Island";

/**
 * The bar across the top. It is clear over the first screen, so a held photograph runs up behind it,
 * and takes a ground once the page moves. The booking link is in it at every width.
 */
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
    <header className="site-bar sticky top-0 z-40 border-b border-line bg-paper/92 text-ink backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-card focus:bg-ink focus:px-4 focus:py-2 focus:font-semibold focus:text-paper">
        {t.skip}
      </a>
      <div className="container-x flex h-[var(--bar)] items-center gap-4 sm:gap-5">
        <Link href={href(locale)} className="shrink-0">
          <Logo stack />
          <span className="sr-only">: {t.home}</span>
        </Link>
        <nav aria-label="Primary" className="ml-auto hidden xl:block">
          <NavLinks items={primary} className="flex items-center gap-[clamp(0.75rem,1.45vw,2rem)] whitespace-nowrap text-[0.9375rem]" />
        </nav>
        <div className="ml-auto flex items-center gap-3 whitespace-nowrap xl:ml-0">
          <div className="hidden md:block">
            <LocaleSwitcher current={locale} label={t.language} />
          </div>
          <AccountLink signIn={signIn} dashboard={dashboard} className="nav-link hidden py-2.5 text-[0.9375rem] text-ink/85 hover:text-ink xl:block" />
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
          {/* The same quiet plate as the mockup: the one solid plate on a page is in the page, not in the bar. */}
          <Link href={href(locale, "/book")} className={buttonClass("ghost-dark", "sm", "!whitespace-normal text-center !leading-[1.15] max-sm:max-w-[7.25rem] max-sm:px-3")}>
            {t.bookShort}
          </Link>
          <Island
            name="MobileNav"
            component={MobileNav}
            props={{
              items: primary,
              secondary,
              account: { signIn, dashboard },
              cta: { href: href(locale, "/book"), label: t.book },
              home: { href: href(locale), label: t.home },
              brandName: brand.legalName,
              labels: { menu: t.menu, close: t.close },
              contact: { title: c.title, people, call: c.call, email: c.email },
            }}
            extra={{ footer: <LocaleSwitcher current={locale} label={t.language} /> }}
          />
        </div>
      </div>
      <span aria-hidden="true" className="site-progress" />
    </header>
  );
}
