import Link from "next/link";
import { brand } from "@/brand.config";
import { founders } from "@/data/founders";
import { href, translationStatus, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ContactLines } from "./ContactMenu";
import { Logo } from "./Logo";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { NewsletterForm } from "./NewsletterForm";

/**
 * Every page ends on the three people: their names, numbers and addresses first, then the
 * site map, then the standing disclaimers.
 */
export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const n = dict.site.nav;
  const f = dict.site.footer;
  const c = dict.site.contact;
  const cols = [
    {
      title: f.explore,
      links: [
        ["/services", n.services],
        ["/pricing", n.pricing],
        ["/colleges", n.colleges],
        ["/tools", n.tools],
        ["/resources", n.resources],
      ],
    },
    {
      title: f.families,
      links: [
        ["/parents", n.parents],
        ["/students", n.students],
        ["/international", n.international],
        ["/how-it-works", n.howItWorks],
        ["/faq", n.faq],
      ],
    },
    {
      title: f.company,
      links: [
        ["/founders", n.founders],
        ["/about", n.about],
        ["/methodology", n.methodology],
        ["/contact", n.contact],
        ["/book", n.bookShort],
        ["/login", n.signIn],
      ],
    },
    {
      title: f.legal,
      links: [
        ["/legal/privacy", f.privacy],
        ["/legal/terms", f.terms],
        ["/legal/refunds", f.refunds],
        ["/legal/disclaimer", f.disclaimer],
        ["/legal/cookies", f.cookies],
        ["/legal/accessibility", f.accessibility],
        ["/legal/privacy-requests", f.dataRequests],
        ["/data-methodology", f.dataMethodology],
        ["/photo-credits", f.photoCredits],
      ],
    },
  ] as const;

  return (
    <footer className="border-t border-line bg-paper text-ink">
      <div className="container-x pb-10 pt-16 sm:pt-24">
        <section aria-labelledby="footer-contact" className="footer-contacts">
          <div className="grid gap-x-16 gap-y-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
            <h2 id="footer-contact" className="display text-5xl sm:text-6xl">
              {c.title}
            </h2>
            <p className="max-w-[44ch] text-muted">{c.body}</p>
          </div>
          <ul className="mt-10 grid border-t border-line sm:grid-cols-3">
            {founders.map((p) => (
              <li key={p.slug} className="border-b border-line py-6 sm:border-b-0 sm:border-l sm:py-7 sm:pl-[clamp(1rem,2.4vw,2.5rem)] sm:first:border-l-0 sm:first:pl-0">
                <p className="display text-3xl">{p.name}</p>
                <ContactLines person={{ name: p.name, ...p.contact }} callLabel={c.call} emailLabel={c.email} className="mt-3 text-ink/90" />
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-4 grid gap-x-16 gap-y-12 border-t border-line pt-12 sm:mt-0 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-muted">{f.tagline}</p>
            <h2 className="mt-9 font-[650]">{f.newsletterTitle}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.newsletterBody}</p>
            <NewsletterForm
              locale={locale}
              labels={{ placeholder: f.newsletterPlaceholder, cta: f.newsletterCta, consent: f.newsletterConsent, ok: f.newsletterOk, error: dict.site.common.errorGeneric, sending: dict.site.common.sending, rate: dict.site.common.errorRate, invalid: dict.app.errors.email }}
            />
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4">
            {cols.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h2 className="kicker">{col.title}</h2>
                <ul className="mt-3 text-[0.9375rem]">
                  {col.links.map(([path, label]) => (
                    <li key={path}>
                      <Link href={href(locale, path)} className="flex min-h-10 items-center text-muted transition-colors duration-150 hover:text-ink sm:min-h-8">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-x-16 gap-y-3 border-t border-line pt-8 text-sm leading-relaxed text-muted lg:grid-cols-2">
          <p className="max-w-[60ch]">{dict.site.common.independent}</p>
          <div className="max-w-[60ch] space-y-3">
            <p>{dict.site.common.noGuarantee}</p>
            {translationStatus[locale] === "machine-draft" ? <p>{f.translationNotice}</p> : null}
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm text-muted">
          <p>
            © {new Date().getFullYear()} {brand.legalName}. {f.rights}
          </p>
          <LocaleSwitcher current={locale} label={n.language} />
        </div>
      </div>
    </footer>
  );
}
