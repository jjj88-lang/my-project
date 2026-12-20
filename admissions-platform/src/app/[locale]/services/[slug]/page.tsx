import Link from "next/link";
import { notFound } from "next/navigation";
import { FinalCta } from "@/components/site/FinalCta";
import { PackageCard } from "@/components/site/PackageCard";
import { FaqJsonLd, FaqList } from "@/components/ui/Faq";
import { ButtonLink, PageHero, Section, SectionHead } from "@/components/ui/primitives";
import { brand } from "@/brand.config";
import { serviceMeta } from "@/content/en/services";
import { founderBySlug } from "@/data/founders";
import { packageBySlug } from "@/data/pricing";
import { href, locales } from "@/i18n/config";
import { jsonLd, loadLocale, pageMeta } from "@/lib/page";

type Params = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) => Object.keys(serviceMeta).map((slug) => ({ locale, slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const { locale, dict } = await loadLocale(params);
  const s = dict.services.items[slug as keyof typeof dict.services.items];
  if (!s) return {};
  return pageMeta(locale, `/services/${slug}`, s.name, s.summary);
}

export default async function ServicePage({ params }: Params) {
  const { slug } = await params;
  const { locale, dict } = await loadLocale(params);
  const t = dict.services;
  const s = t.items[slug as keyof typeof t.items];
  const meta = serviceMeta[slug];
  if (!s || !meta) notFound();
  const mentors = meta.mentors.map(founderBySlug).filter((m) => m !== undefined);
  const pkgs = meta.packages.map(packageBySlug).filter((p) => p !== undefined);
  const related = Object.keys(serviceMeta).filter((k) => k !== slug && serviceMeta[k].group === meta.group).slice(0, 3);
  const ld = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.summary,
    provider: { "@type": "EducationalOrganization", name: brand.name, url: brand.siteUrl },
    serviceType: "College admissions mentoring",
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <FaqJsonLd items={s.faq} />
      <PageHero title={s.name} body={s.tagline}>
        <ButtonLink href={href(locale, "/book")} variant="accent" size="lg">
          {dict.site.nav.book}
        </ButtonLink>
        <ButtonLink href="#packages" variant="ghost" size="lg">
          {t.page.packages}
        </ButtonLink>
      </PageHero>

      <Section>
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <p className="max-w-[40ch] text-2xl leading-relaxed">{s.summary}</p>
            <h2 className="kicker mt-12">{t.page.includes}</h2>
            <ul className="mt-3 border-t border-line text-lg">
              {s.includes.map((line) => (
                <li key={line} className="border-b border-line py-3.5">
                  {line}
                </li>
              ))}
            </ul>
          </div>
          <aside className="space-y-12">
            <div>
              <h2 className="kicker">{t.page.forWho}</h2>
              <ul className="mt-3 border-t border-line">
                {s.forWho.map((line) => (
                  <li key={line} className="border-b border-line py-3.5">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="kicker">{t.page.mentors}</h2>
              <ul className="mt-3 border-t border-line">
                {mentors.map((m) => (
                  <li key={m.slug} className="border-b border-line">
                    <Link href={href(locale, `/founders/${m.slug}`)} className="group flex min-h-14 items-baseline justify-between gap-4 py-3">
                      <span className="display text-3xl transition-colors duration-200 group-hover:text-lamp">{m.name}</span>
                      <span className="num text-sm font-semibold text-lamp">
                        {m.score.label} {m.score.value}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </Section>

      <Section tone="paper-2" labelledBy="svc-process">
        <SectionHead id="svc-process" title={s.tagline} />
        {/* The steps happen in this order, so each carries its number as a figure. */}
        <ol className="mt-14 grid gap-x-12 md:grid-cols-3">
          {s.process.map((step, i) => (
            <li key={step.title} className="border-t border-line pb-9 pt-5">
              <span aria-hidden="true" className="display num block text-5xl text-lamp">
                {i + 1}
              </span>
              <h3 className="mt-4 text-xl font-[650]">{step.title}</h3>
              <p className="mt-2 max-w-[44ch] leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <div>
            <h2 className="kicker">{t.page.outcomes}</h2>
            <ul className="mt-3 border-t border-line text-lg">
              {s.outcomes.map((line) => (
                <li key={line} className="border-b border-line py-3.5">
                  {line}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="kicker">{t.page.boundary}</h2>
            <p className="mt-3 max-w-[52ch] border-t border-line pt-4 text-lg leading-relaxed">{s.boundary}</p>
            <p className="mt-4 max-w-[52ch] text-sm text-muted">{dict.site.common.noGuarantee}</p>
          </div>
        </div>
      </Section>

      <Section id="packages" labelledBy="svc-packages" className="!pb-10">
        <SectionHead id="svc-packages" title={t.page.packages} body={t.page.packagesBody} split />
        <div className="mt-12 border-b border-line">
          {pkgs.map((pkg) => (
            <PackageCard key={pkg.slug} pkg={pkg} locale={locale} dict={dict} />
          ))}
        </div>
      </Section>

      <Section tone="paper-2" labelledBy="svc-faq">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <SectionHead id="svc-faq" title={t.page.faq} size="sub" />
            <h2 className="kicker mt-12">{t.page.related}</h2>
            <ul className="mt-2">
              {related.map((r) => (
                <li key={r}>
                  <Link href={href(locale, `/services/${r}`)} className="link-underline inline-block py-2 font-semibold">
                    {t.items[r as keyof typeof t.items].name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <FaqList items={s.faq} />
        </div>
      </Section>
      <FinalCta locale={locale} dict={dict} title={t.page.notSure} body={t.page.notSureBody} />
    </>
  );
}
