import Link from "next/link";
import { FinalCta } from "@/components/site/FinalCta";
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
      <PageHero title={t.hero.title} body={t.hero.body}>
        <ButtonLink href={href(locale, "/book")} variant="accent" size="lg">
          {dict.site.nav.book}
        </ButtonLink>
      </PageHero>
      {/* The price list is this page's sheet of bone, as on the homepage: every figure lit, in plain sight.
          Each group opens with its name set large, then one row per package. */}
      <div className="bone bg-paper text-ink">
      {pricingStatus.approved ? null : (
        <div role="note" className="border-b border-line">
          <p className="container-x py-4 text-sm font-semibold text-lamp">{t.proposedBanner}</p>
        </div>
      )}
      {ORDER.map((group, gi) => {
        const list = packages.filter((p) => p.group === group);
        const g = t.groups[group];
        return (
          <Section key={group} labelledBy={`pricing-${group}`} className={`!pb-6 sm:!pb-10 ${gi === 0 ? "!border-t-0" : ""}`}>
            <SectionHead id={`pricing-${group}`} title={g.title} body={g.body} split />
            <div className="mt-10 border-b border-line sm:mt-14">
              {list.map((pkg) => (
                <PackageCard key={pkg.slug} pkg={pkg} locale={locale} dict={dict} />
              ))}
            </div>
          </Section>
        );
      })}
      <p className="container-x pb-20 pt-2 text-sm text-muted sm:pb-28">{t.currencyNote}</p>
      </div>

      <Section tone="paper-2" labelledBy="pricing-policies">
        <SectionHead id="pricing-policies" title={t.policies.title} />
        <ul className="mt-14 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-4">
          {t.policies.items.map((it) => (
            <li key={it.title} className="border-t border-line pb-9 pt-5">
              <h3 className="text-xl font-[650] leading-snug">{it.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{it.body}</p>
            </li>
          ))}
        </ul>
        <p>
          <Link href={href(locale, "/legal/refunds")} className="link-underline inline-block py-2 font-semibold">
            {t.policies.refundLink}
          </Link>
        </p>
      </Section>

      <Section labelledBy="pricing-compare">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <SectionHead id="pricing-compare" title={t.compare.title} body={t.compare.body} size="sub" className="self-start lg:sticky lg:top-28" />
          <div>
            <table className="w-full text-left text-[0.95rem]">
              <thead>
                <tr className="eyebrow border-b border-line text-muted">
                  <th scope="col" className="py-3 pr-4 font-medium">{t.compare.colSource}</th>
                  <th scope="col" className="py-3 text-right font-medium">{t.compare.colPrice}</th>
                </tr>
              </thead>
              <tbody>
                {marketReferences.map((m) => (
                  <tr key={m.label} className="border-b border-line align-top">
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
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <SectionHead id="pricing-faq" title={t.faqTitle} size="sub" className="self-start lg:sticky lg:top-28" />
          <FaqList items={t.faq} />
        </div>
      </Section>
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
