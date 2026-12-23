import Link from "next/link";
import { FinalCta } from "@/components/site/FinalCta";
import { ContactLines } from "@/components/site/ContactMenu";
import { FounderPortrait } from "@/components/site/FounderPortrait";
import { PageHero, Section, SectionHead, fmt } from "@/components/ui/primitives";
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
      <PageHero title={t.title} body={t.body} />
      {/* One founder after another, each opened by the place they applied from, as on the homepage. */}
      <ul>
        {founders.map((f, i) => {
          const p = dict.founders.people[f.slug];
          // The headline score is set as a figure above the name, so the list below does not repeat it.
          const scoreLine = `${f.score.label} ${f.score.value}`;
          const facts = p.facts.filter((fact) => !(fact.startsWith(scoreLine) && fact.slice(scoreLine.length).trim().length <= 1));
          return (
            <li key={f.slug} className="border-t border-line">
              <article className="container-x py-16 sm:py-24" aria-labelledby={`founder-${f.slug}`}>
                <p>
                  <span className="kicker block">{t.from}</span>
                  <span className="display t-place mt-2 block">{p.origin}</span>
                </p>
                <div className="mt-10 grid gap-x-16 gap-y-10 md:mt-14 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
                  <Link href={href(locale, `/founders/${f.slug}`)} className="block w-full max-w-sm md:order-2 md:max-w-[30rem] md:justify-self-end" aria-hidden="true" tabIndex={-1}>
                    <FounderPortrait founder={f} preload={i === 0} sizes="(min-width: 768px) 36vw, 90vw" />
                  </Link>
                  <div>
                    {f.photo ? (
                      <p className="display t-figure num text-lamp">
                        <span className="text-[0.42em] tracking-[0.05em]">{f.score.label}</span> {f.score.value}
                      </p>
                    ) : null}
                    <h2 id={`founder-${f.slug}`} className={`text-3xl font-[650] leading-tight sm:text-4xl ${f.photo ? "mt-7" : ""}`}>
                      {f.name}
                    </h2>
                    <p className="mt-2 text-muted">{p.role}</p>
                    <p className="mt-6 max-w-[46ch] text-xl leading-relaxed">{p.headline}</p>
                    <ul className="mt-8 max-w-2xl border-t border-line">
                      {facts.map((fact) => (
                        <li key={fact} className="border-b border-line py-3 text-ink/90">
                          {fact}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted">
                      <span className="font-semibold text-ink/85">{t.admittedTo}:</span> {f.admitted.join(" · ")}
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-x-10 gap-y-3">
                      <Link href={href(locale, `/founders/${f.slug}`)} className="link-underline py-2 font-semibold">
                        {fmt(t.profileCta, { name: f.firstName })}
                      </Link>
                      <ContactLines person={{ name: f.name, ...f.contact }} callLabel={dict.site.contact.call} emailLabel={dict.site.contact.email} className="sm:!flex-row sm:flex-wrap sm:gap-x-6" />
                    </div>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
      <Section tone="paper-2" labelledBy="founders-why">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <SectionHead id="founders-why" title={t.whyTitle} body={t.whyBody} size="sub" />
          <div>
            <h2 className="kicker">{t.limitsTitle}</h2>
            <ul className="mt-4 border-t border-line">
              {t.limits.map((l) => (
                <li key={l} className="max-w-[60ch] border-b border-line py-4 leading-relaxed text-ink/90">
                  {l}
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-[60ch] text-sm leading-relaxed text-muted">{dict.site.common.independent}</p>
          </div>
        </div>
      </Section>
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
