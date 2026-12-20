import Link from "next/link";
import { notFound } from "next/navigation";
import { FinalCta } from "@/components/site/FinalCta";
import { ContactLines } from "@/components/site/ContactMenu";
import { FounderPortrait } from "@/components/site/FounderPortrait";
import { ButtonLink, Rise, Section, fmt } from "@/components/ui/primitives";
import { brand } from "@/brand.config";
import { founderBySlug, founders } from "@/data/founders";
import { href, locales } from "@/i18n/config";
import { jsonLd, loadLocale, pageMeta } from "@/lib/page";

type Params = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) => founders.map((f) => ({ locale, slug: f.slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const { locale, dict } = await loadLocale(params);
  const f = founderBySlug(slug);
  if (!f) return {};
  const p = dict.founders.people[f.slug];
  return pageMeta(locale, `/founders/${f.slug}`, f.name, p.short);
}

export default async function FounderPage({ params }: Params) {
  const { slug } = await params;
  const { locale, dict } = await loadLocale(params);
  const f = founderBySlug(slug);
  if (!f) notFound();
  const t = dict.founders.page;
  const p = dict.founders.people[f.slug];
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: f.name,
    jobTitle: p.role,
    worksFor: { "@type": "Organization", name: brand.legalName },
    description: p.short,
    url: `${brand.siteUrl}${href(locale, `/founders/${f.slug}`)}`,
  };
  const rows: [string, string][] = [
    [t.from, p.origin],
    [t.studies, p.cornell],
    [f.score.label, f.score.value],
    [t.languages, p.languages],
  ];
  // The headline score has its own row in the table, so the list below it does not repeat it.
  const scoreLine = `${f.score.label} ${f.score.value}`;
  const facts = p.facts.filter((fact) => !(fact.startsWith(scoreLine) && fact.slice(scoreLine.length).trim().length <= 1));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(person)} />
      {/* Set like one beat of the homepage scene, at full size: score, name, portrait, and the place along the bottom. */}
      <div className="container-x -mt-[var(--bar)] pb-12 pt-[calc(var(--bar)+2.5rem)] sm:pb-16 sm:pt-[calc(var(--bar)+4rem)]">
        <Link href={href(locale, "/founders")} className="link-underline inline-block py-2 text-sm font-semibold">
          {t.allFounders}
        </Link>
        <div className="mt-8 grid gap-x-16 gap-y-10 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:items-end">
          <div>
            {f.photo ? (
              <p className="display t-figure num text-lamp">
                <span className="text-[0.42em] tracking-[0.05em]">{f.score.label}</span> {f.score.value}
              </p>
            ) : null}
            <h1 className={`display t-title ${f.photo ? "mt-5" : ""}`}>
              <Rise text={f.name} />
            </h1>
            <p className="mt-5 text-muted">{p.role}</p>
            <p className="mt-5 max-w-[44ch] text-xl leading-relaxed text-ink/90">{p.headline}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
              <ButtonLink href={href(locale, `/book?mentor=${f.slug}`)} variant="accent" size="lg">
                {fmt(t.bookWith, { name: f.firstName })}
              </ButtonLink>
              <ContactLines person={{ name: f.name, ...f.contact }} callLabel={dict.site.contact.call} emailLabel={dict.site.contact.email} />
            </div>
          </div>
          <FounderPortrait founder={f} preload sizes="(min-width: 768px) 30vw, 90vw" className="w-full max-w-sm md:justify-self-end" />
        </div>
        <p className="mt-12 sm:mt-16">
          <span className="kicker block">{t.from}</span>
          <span className="display t-place mt-2 block">{p.origin}</span>
        </p>
      </div>

      <Section>
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="prose-x space-y-6 text-lg leading-relaxed">
            {p.bio.map((para) => (
              <p key={para.slice(0, 32)}>{para}</p>
            ))}
            <h2>{t.outside}</h2>
            <p>{p.outside}</p>
          </div>
          <aside className="space-y-12">
            <div>
              <h2 className="kicker">{t.quickFacts}</h2>
              <dl className="mt-3 border-t border-line">
                {rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 border-b border-line py-3">
                    <dt className="text-muted">{k}</dt>
                    <dd className="font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <ul>
                {facts.map((fact) => (
                  <li key={fact} className="border-b border-line py-3 text-ink/90">
                    {fact}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="kicker">{t.admittedTo}</h2>
              {/* Text only, set like the list on the homepage: we do not use university logos. */}
              <ul className="display mt-3 flex flex-wrap gap-x-[0.4em] gap-y-1 text-4xl">
                {f.admitted.map((c, i) => (
                  <li key={c}>
                    {c}
                    {i < f.admitted.length - 1 ? (
                      <span aria-hidden="true" className="ml-[0.4em] font-light text-ink/30">
                        /
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
              <p className="mt-4 max-w-[52ch] text-xs leading-relaxed text-muted">{t.admittedNote}</p>
            </div>
            <div>
              <h2 className="kicker">{t.helpsWith}</h2>
              <ul className="mt-3 border-t border-line">
                {p.helps.map((h) => (
                  <li key={h} className="border-b border-line py-3">
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
        <p className="mt-16 max-w-[60ch] border-t border-line pt-6 text-sm leading-relaxed text-muted">{dict.site.common.independent}</p>
      </Section>
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
