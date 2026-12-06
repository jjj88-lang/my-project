import Link from "next/link";
import { brand } from "@/brand.config";
import { href, translationStatus, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { Logo } from "./Logo";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { NewsletterForm } from "./NewsletterForm";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const n = dict.site.nav;
  const f = dict.site.footer;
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
      ],
    },
  ] as const;

  return (
    <footer className="on-dark bg-night text-paper">
      <div className="container-x py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_2fr]">
          <div>
            <Logo className="text-white" />
            <p className="mt-4 max-w-xs text-mist">{f.tagline}</p>
            <div className="mt-8 max-w-sm">
              <h2 className="display text-2xl">{f.newsletterTitle}</h2>
              <p className="mt-2 text-sm leading-relaxed text-mist">{f.newsletterBody}</p>
              <NewsletterForm
                locale={locale}
                labels={{ placeholder: f.newsletterPlaceholder, cta: f.newsletterCta, consent: f.newsletterConsent, ok: f.newsletterOk, error: dict.site.common.errorGeneric, sending: dict.site.common.sending, rate: dict.site.common.errorRate, invalid: dict.app.errors.email }}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {cols.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h2 className="eyebrow text-mist/70">{col.title}</h2>
                <ul className="mt-4 space-y-2.5 text-[0.95rem]">
                  {col.links.map(([path, label]) => (
                    <li key={path}>
                      <Link href={href(locale, path)} className="text-paper/85 hover:text-white">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-8 text-sm leading-relaxed text-mist">
          <p className="max-w-4xl">{dict.site.common.independent}</p>
          <p className="mt-3 max-w-4xl">{dict.site.common.noGuarantee}</p>
          {translationStatus[locale] === "machine-draft" ? <p className="mt-3 max-w-4xl text-mist/80">{f.translationNotice}</p> : null}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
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
