import Link from "next/link";
import { notFound } from "next/navigation";
import { FinalCta } from "@/components/home/sections";
import { ContactLines } from "@/components/site/ContactMenu";
import { FounderPortrait } from "@/components/site/FounderPortrait";
import { ButtonLink, Check, Eyebrow, Section, fmt } from "@/components/ui/primitives";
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
      <div className="border-b border-line bg-paper-2">
        <div className="container-x grid items-center gap-10 pb-14 pt-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16 md:pb-20 md:pt-16">
          <FounderPortrait founder={f} pendingLabel={t.photoPending} preload sizes="(min-width: 768px) 40vw, 90vw" className="max-w-sm" />
          <div>
            <Link href={href(locale, "/founders")} className="text-sm font-semibold text-muted hover:text-ink">
              ← {t.allFounders}
            </Link>
            <div className="mt-7">
              <Eyebrow className="text-pine-700">{p.role}</Eyebrow>
            </div>
            <h1 className="display mt-4 text-5xl sm:text-7xl">{f.name}</h1>
            <p className="mt-5 max-w-[44ch] text-xl leading-relaxed text-muted">{p.headline}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ButtonLink href={href(locale, `/book?mentor=${f.slug}`)} variant="accent" size="lg" arrow>
                {fmt(t.bookWith, { name: f.firstName })}
              </ButtonLink>
              <ContactLines person={{ name: f.name, ...f.contact }} callLabel={dict.site.contact.call} emailLabel={dict.site.contact.email} />
            </div>
          </div>
        </div>
      </div>

      <Section>
        <div className="grid gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20">
          <div className="prose-x reveal space-y-6 text-lg leading-relaxed text-ink/85">
            {p.bio.map((para) => (
              <p key={para.slice(0, 32)}>{para}</p>
            ))}
            <h2 className="display !mt-12 text-3xl text-ink">{t.outside}</h2>
            <p>{p.outside}</p>
          </div>
          <aside className="reveal space-y-10">
            <div className="rounded-card border border-line bg-card p-7">
              <h2 className="text-lg font-semibold">{t.quickFacts}</h2>
              <dl className="mt-4 divide-y divide-line border-t border-line">
                {rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[7rem_1fr] gap-4 py-3 text-[0.95rem]">
                    <dt className="text-muted">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              <ul className="space-y-2.5 border-t border-line pt-5 text-[0.95rem]">
                {facts.map((fact) => (
                  <li key={fact} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-sun" />
                    {fact}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-lg font-semibold">{t.admittedTo}</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {f.admitted.map((c) => (
                  <li key={c} className="rounded-full border border-line bg-paper-2 px-3.5 py-1.5 text-sm">
                    {c}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-muted">{t.admittedNote}</p>
            </div>
            <div>
              <h2 className="text-lg font-semibold">{t.helpsWith}</h2>
              <ul className="mt-4 space-y-2.5">
                {p.helps.map((h) => (
                  <li key={h} className="flex gap-3">
                    <Check className="mt-1 text-pine-700" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
        <p className="mt-16 max-w-[52ch] border-t border-line pt-6 text-sm leading-relaxed text-muted">{dict.site.common.independent}</p>
      </Section>
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
