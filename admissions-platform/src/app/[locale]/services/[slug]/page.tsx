import Link from "next/link";
import { notFound } from "next/navigation";
import { FinalCta } from "@/components/home/sections";
import { PackageCard } from "@/components/site/PackageCard";
import { FaqJsonLd, FaqList } from "@/components/ui/Faq";
import { ButtonLink, Check, Eyebrow, PageHero, Section, SectionHead } from "@/components/ui/primitives";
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
      <PageHero eyebrow={t.page.groups[meta.group].title} title={s.name} body={s.tagline}>
        <ButtonLink href={href(locale, "/book")} arrow>
          {dict.site.nav.book}
        </ButtonLink>
        <ButtonLink href="#packages" variant="ghost">
          {t.page.packages}
        </ButtonLink>
      </PageHero>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20">
          <div className="reveal">
            <p className="text-2xl leading-relaxed">{s.summary}</p>
            <h2 className="eyebrow mt-12 text-pine-700">{t.page.includes}</h2>
            <ul className="mt-5 space-y-3 text-lg">
              {s.includes.map((line) => (
                <li key={line} className="flex gap-3">
                  <Check className="mt-1.5 text-pine-700" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
          <aside className="reveal space-y-8">
            <div className="rounded-2xl border border-line bg-card p-7">
              <h2 className="eyebrow text-pine-700">{t.page.forWho}</h2>
              <ul className="mt-4 space-y-3">
                {s.forWho.map((line) => (
                  <li key={line} className="border-t border-line pt-3 first:border-0 first:pt-0">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-line bg-card p-7">
              <h2 className="eyebrow text-pine-700">{t.page.mentors}</h2>
              <ul className="mt-4 space-y-3">
                {mentors.map((m) => (
                  <li key={m.slug}>
                    <Link href={href(locale, `/founders/${m.slug}`)} className="group flex items-baseline justify-between gap-4">
                      <span className="link-underline font-medium">{m.name}</span>
                      <span className="num text-xs text-muted">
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
        <SectionHead id="svc-process" eyebrow={t.page.process} title={s.tagline} />
        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {s.process.map((step, i) => (
            <li key={step.title} className="reveal border-t border-ink/20 pt-6">
              <Eyebrow className="text-pine-700">{String(i + 1).padStart(2, "0")}</Eyebrow>
              <h3 className="mt-3 text-xl font-medium">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-16 grid gap-10 lg:grid-cols-2">
          <div className="reveal">
            <h2 className="eyebrow text-pine-700">{t.page.outcomes}</h2>
            <ul className="mt-5 space-y-3 text-lg">
              {s.outcomes.map((line) => (
                <li key={line} className="flex gap-3">
                  <Check className="mt-1.5 text-pine-700" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
          <div className="reveal rounded-2xl border border-line bg-card p-7">
            <h2 className="eyebrow text-pine-700">{t.page.boundary}</h2>
            <p className="mt-4 text-lg leading-relaxed">{s.boundary}</p>
            <p className="mt-4 text-sm text-muted">{dict.site.common.noGuarantee}</p>
          </div>
        </div>
      </Section>

      <Section id="packages" labelledBy="svc-packages">
        <SectionHead id="svc-packages" title={t.page.packages} body={t.page.packagesBody} />
        <div className={`mt-12 grid gap-6 ${pkgs.length > 1 ? "md:grid-cols-2 lg:grid-cols-3" : ""}`}>
          {pkgs.map((pkg) => (
            <PackageCard key={pkg.slug} pkg={pkg} locale={locale} dict={dict} wide={pkgs.length === 1} />
          ))}
        </div>
      </Section>

      <Section tone="paper-2" labelledBy="svc-faq">
        <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <div>
            <SectionHead id="svc-faq" title={t.page.faq} />
            <h2 className="eyebrow mt-12 text-muted">{t.page.related}</h2>
            <ul className="mt-4 space-y-2">
              {related.map((r) => (
                <li key={r}>
                  <Link href={href(locale, `/services/${r}`)} className="link-underline font-medium">
                    {t.items[r as keyof typeof t.items].name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="reveal">
            <FaqList items={s.faq} />
          </div>
        </div>
      </Section>
      <FinalCta locale={locale} dict={dict} title={t.page.notSure} body={t.page.notSureBody} />
    </>
  );
}
