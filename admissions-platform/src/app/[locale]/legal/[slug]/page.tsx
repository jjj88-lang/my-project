import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero, Section, fmt } from "@/components/ui/primitives";
import { LEGAL_VERSION } from "@/content/en/legal";
import { en } from "@/content/en";
import { href, locales } from "@/i18n/config";
import { loadLocale, pageMeta } from "@/lib/page";

type Params = { params: Promise<{ locale: string; slug: string }> };
type Slug = keyof typeof en.legal.docs;

export function generateStaticParams() {
  return locales.flatMap((locale) => Object.keys(en.legal.docs).map((slug) => ({ locale, slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const { locale, dict } = await loadLocale(params);
  const doc = dict.legal.docs[slug as Slug];
  if (!doc) return {};
  return pageMeta(locale, `/legal/${slug}`, doc.title, doc.summary);
}

export default async function LegalPage({ params }: Params) {
  const { slug } = await params;
  const { locale, dict } = await loadLocale(params);
  const t = dict.legal;
  const doc = t.docs[slug as Slug];
  if (!doc) notFound();
  return (
    <>
      <PageHero eyebrow={dict.site.footer.legal} title={doc.title} />
      <div role="note" className="border-b border-ink/30 bg-ink/[0.07]">
        <p className="container-x py-3 text-sm text-lamp">
          {t.page.draftBanner} <span className="num">{fmt(t.page.version, { v: LEGAL_VERSION })}</span>
          {locale !== "en" ? ` ${t.page.englishOnly}` : ""}
        </p>
      </div>
      <Section>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-20">
          <article className="max-w-[70ch]" lang={locale === "en" ? undefined : "en"}>
            <div className="rounded-card border border-line bg-card p-7">
              <h2 className="eyebrow text-lamp">{t.page.summary}</h2>
              <p className="mt-3 text-lg leading-relaxed">{doc.summary}</p>
            </div>
            {doc.sections.map((s) => (
              <section key={s.heading} className="mt-10">
                <h2 className="display text-3xl">{s.heading}</h2>
                {s.paragraphs?.map((p) => (
                  <p key={p.slice(0, 32)} className="mt-4 leading-relaxed text-ink/85">
                    {p}
                  </p>
                ))}
                {s.list ? (
                  <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-ink/85 marker:text-lamp">
                    {s.list.map((li) => (
                      <li key={li.slice(0, 32)}>{li}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </article>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="eyebrow text-muted">{t.page.other}</h2>
            <ul className="mt-2">
              {(Object.keys(t.docs) as Slug[]).filter((k) => k !== slug).map((k) => (
                <li key={k}>
                  <Link href={href(locale, `/legal/${k}`)} className="link-underline inline-block py-2">
                    {t.docs[k].title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={href(locale, "/legal/privacy-requests")} className="link-underline inline-block py-2">
                  {dict.site.footer.dataRequests}
                </Link>
              </li>
            </ul>
          </aside>
        </div>
      </Section>
    </>
  );
}
