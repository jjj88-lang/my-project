import Link from "next/link";
import { FinalCta } from "@/components/home/sections";
import { ContactLines } from "@/components/site/ContactMenu";
import { FounderPortrait } from "@/components/site/FounderPortrait";
import { Arrow, PageHero, Section, SectionHead, fmt } from "@/components/ui/primitives";
import { founders } from "@/data/founders";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/founders", dict.founders.page.eyebrow, dict.founders.page.body);
}

export default async function FoundersPage({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.founders.page;
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <Section>
        <ul className="space-y-20">
          {founders.map((f, i) => {
            const p = dict.founders.people[f.slug];
            return (
              <li key={f.slug} className="reveal grid items-start gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14">
                <Link href={href(locale, `/founders/${f.slug}`)} className={`block ${i % 2 ? "md:order-2" : ""}`} aria-hidden="true" tabIndex={-1}>
                  <FounderPortrait founder={f} pendingLabel={t.photoPending} preload={i === 0} sizes="(min-width: 768px) 40vw, 90vw" className="max-w-md shadow-[var(--shadow-soft)]" />
                </Link>
                <div>
                  <p className="kicker text-pine-700">{p.role}</p>
                  <h2 className="display mt-3 text-4xl sm:text-5xl">{f.name}</h2>
                  <p className="mt-3 text-sm font-semibold text-muted">{p.origin} → Cornell</p>
                  <p className="mt-6 text-xl leading-relaxed">{p.headline}</p>
                  <ul className="mt-6 space-y-2 text-ink/85">
                    {p.facts.map((fact) => (
                      <li key={fact} className="flex gap-3">
                        <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-sun" />
                        {fact}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 text-sm text-muted">
                    <span className="font-medium text-ink/80">{t.admittedTo}:</span> {f.admitted.join(" · ")}
                  </p>
                  <Link href={href(locale, `/founders/${f.slug}`)} className="mt-6 inline-flex items-center gap-1.5 font-medium text-pine-700">
                    <span className="link-underline">{fmt(t.profileCta, { name: f.firstName })}</span>
                    <Arrow />
                  </Link>
                  <ContactLines person={{ name: f.name, ...f.contact }} callLabel={dict.site.contact.call} emailLabel={dict.site.contact.email} className="mt-6 border-t border-line pt-5" />
                </div>
              </li>
            );
          })}
        </ul>
      </Section>
      <Section tone="paper-2" labelledBy="founders-why">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <SectionHead id="founders-why" title={t.whyTitle} body={t.whyBody} />
          <div className="reveal">
            <h2 className="text-xl font-medium">{t.limitsTitle}</h2>
            <ul className="mt-5 space-y-4 text-muted">
              {t.limits.map((l) => (
                <li key={l} className="border-t border-line pt-4 leading-relaxed">
                  {l}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-muted">{dict.site.common.independent}</p>
          </div>
        </div>
      </Section>
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
