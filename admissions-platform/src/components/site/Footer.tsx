import Link from "next/link";
import { brand } from "@/brand.config";
import { founders } from "@/data/founders";
import { href, translationStatus, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ContactLines } from "./ContactMenu";
import { Logo } from "./Logo";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { NewsletterForm } from "./NewsletterForm";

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
    <footer className="border-t border-line bg-paper-2 text-ink">
      <div className="container-x py-14 sm:py-18">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_2fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-muted">{f.tagline}</p>
            <div className="mt-8 max-w-sm">
              <h2 className="display text-xl">{f.newsletterTitle}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.newsletterBody}</p>
              <NewsletterForm
                locale={locale}
                labels={{ placeholder: f.newsletterPlaceholder, cta: f.newsletterCta, consent: f.newsletterConsent, ok: f.newsletterOk, error: dict.site.common.errorGeneric, sending: dict.site.common.sending, rate: dict.site.common.errorRate, invalid: dict.app.errors.email }}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {cols.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h2 className="text-sm font-semibold text-ink">{col.title}</h2>
                <ul className="mt-4 space-y-2.5 text-[0.95rem]">
                  {col.links.map(([path, label]) => (
                    <li key={path}>
                      <Link href={href(locale, path)} className="text-muted hover:text-ink">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <section aria-labelledby="footer-contact" className="mt-12 rounded-card border border-line bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="footer-contact" className="display text-2xl">
              {c.title}
            </h2>
            <p className="text-sm text-muted">{c.body}</p>
          </div>
          <ul className="mt-6 grid gap-6 sm:grid-cols-3">
            {founders.map((p) => (
              <li key={p.slug}>
                <p className="font-semibold">{p.name}</p>
                <ContactLines person={{ name: p.name, ...p.contact }} callLabel={c.call} emailLabel={c.email} className="mt-2 text-ink/85" />
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-10 text-sm leading-relaxed text-muted">
          <p className="max-w-[52ch]">{dict.site.common.independent}</p>
          <p className="mt-3 max-w-[52ch]">{dict.site.common.noGuarantee}</p>
          {translationStatus[locale] === "machine-draft" ? <p className="mt-3 max-w-[52ch]">{f.translationNotice}</p> : null}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <p>
              © {new Date().getFullYear()} {brand.legalName}. {f.rights}
            </p>
            <LocaleSwitcher current={locale} label={n.language} />
          </div>
        </div>
      </div>
    </footer>
  );
}
