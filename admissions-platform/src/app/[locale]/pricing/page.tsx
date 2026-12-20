import Link from "next/link";
import { FinalCta } from "@/components/home/sections";
import { PackageCard } from "@/components/site/PackageCard";
import { FaqJsonLd, FaqList } from "@/components/ui/Faq";
import { ButtonLink, PageHero, Section, SectionHead, fmt } from "@/components/ui/primitives";
import { marketReferences, marketReferencesRetrieved, packages, pricingStatus, type PackageGroup } from "@/data/pricing";
import { href, localeMeta } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";

const ORDER: PackageGroup[] = ["start", "sessions", "test", "essay", "mentorship"];

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/pricing", dict.pricing.hero.eyebrow, dict.pricing.hero.body);
}

export default async function PricingPage({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.pricing;
  const retrieved = new Date(`${marketReferencesRetrieved}T00:00:00Z`).toLocaleDateString(localeMeta[locale].dateLocale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  return (
    <>
      <FaqJsonLd items={t.faq} />
      <PageHero eyebrow={t.hero.eyebrow} title={t.hero.title} body={t.hero.body}>
        <ButtonLink href={href(locale, "/book")} variant="accent" size="lg" arrow>
          {dict.site.nav.book}
        </ButtonLink>
      </PageHero>
      {pricingStatus.approved ? null : (
        <div role="note" className="border-b border-pine-600/30 bg-pine-600/10">
          <p className="container-x py-3 text-sm text-pine-700">{t.proposedBanner}</p>
        </div>
      )}
      <Section className="!pt-14">
        <div className="space-y-16 sm:space-y-20">
          {ORDER.map((group) => {
            const list = packages.filter((p) => p.group === group);
            const g = t.groups[group];
            return (
              <div key={group}>
                {/* The heading sits above its cards, so the cards get the full width and room for their prices. */}
                <div className="reveal grid gap-x-12 gap-y-2 border-t border-ink/15 pt-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-baseline">
                  <h2 className="display text-3xl sm:text-4xl">{g.title}</h2>
                  <p className="max-w-[52ch] text-lg leading-relaxed text-muted">{g.body}</p>
                </div>
                <div className={`mt-8 grid gap-6 ${list.length > 1 ? "md:grid-cols-2 lg:grid-cols-3" : ""}`}>
                  {list.map((pkg) => (
                    <PackageCard key={pkg.slug} pkg={pkg} locale={locale} dict={dict} wide={list.length === 1} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-12 text-sm text-muted">{t.currencyNote}</p>
      </Section>

      <Section tone="paper-2" labelledBy="pricing-policies">
        <SectionHead id="pricing-policies" title={t.policies.title} />
        <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {t.policies.items.map((it) => (
            <li key={it.title} className="reveal border-t border-ink/15 pt-5">
              <h3 className="text-lg font-semibold">{it.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{it.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10">
          <Link href={href(locale, "/legal/refunds")} className="link-underline font-medium text-pine-700">
            {t.policies.refundLink}
          </Link>
        </p>
      </Section>

      <Section labelledBy="pricing-compare">
        <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <SectionHead id="pricing-compare" eyebrow={t.compare.eyebrow} title={t.compare.title} body={t.compare.body} />
          <div className="reveal">
            <table className="w-full text-left text-[0.95rem]">
              <thead>
                <tr className="eyebrow border-b border-ink/15 text-muted">
                  <th scope="col" className="py-3 pr-4 font-medium">{t.compare.colSource}</th>
                  <th scope="col" className="py-3 text-right font-medium">{t.compare.colPrice}</th>
                </tr>
              </thead>
              <tbody>
                {marketReferences.map((m) => (
                  <tr key={m.url} className="border-b border-line align-top">
                    <th scope="row" className="py-3.5 pr-4 font-normal">
                      <a href={m.url} rel="noopener noreferrer nofollow" target="_blank" className="link-underline">
                        {m.label}
                      </a>
                    </th>
                    <td className="num whitespace-nowrap py-3.5 text-right">{m.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-xs text-muted">{fmt(t.compare.retrieved, { date: retrieved })}</p>
          </div>
        </div>
      </Section>

      <Section tone="paper-2" labelledBy="pricing-faq">
        <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <SectionHead id="pricing-faq" title={t.faqTitle} />
          <div className="reveal">
            <FaqList items={t.faq} />
          </div>
        </div>
      </Section>
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
