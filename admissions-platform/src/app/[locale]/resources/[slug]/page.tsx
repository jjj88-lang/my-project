import Link from "next/link";
import { notFound } from "next/navigation";
import { FinalCta } from "@/components/home/sections";
import { Check, Eyebrow, Section, Tag, fmt } from "@/components/ui/primitives";
import { brand } from "@/brand.config";
import { en } from "@/content/en";
import { href, locales } from "@/i18n/config";
import { jsonLd, loadLocale, pageMeta } from "@/lib/page";

type Params = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) => en.resources.articles.map((a) => ({ locale, slug: a.slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const { locale, dict } = await loadLocale(params);
  const a = dict.resources.articles.find((x) => x.slug === slug);
  if (!a) return {};
  return pageMeta(locale, `/resources/${a.slug}`, a.title, a.description, { openGraph: { type: "article", title: a.title, description: a.description } });
}

export default async function ArticlePage({ params }: Params) {
  const { slug } = await params;
  const { locale, dict } = await loadLocale(params);
  const t = dict.resources;
  const a = t.articles.find((x) => x.slug === slug);
  if (!a) notFound();
  const more = t.articles.filter((x) => x.slug !== a.slug).slice(0, 3);
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    author: { "@type": "Organization", name: brand.name },
    publisher: { "@type": "Organization", name: brand.name },
    mainEntityOfPage: `${brand.siteUrl}${href(locale, `/resources/${a.slug}`)}`,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <div className="relative overflow-hidden border-b border-line bg-paper-2">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-40 size-[34rem] rounded-full bg-sage blur-3xl" />
        <div className="container-x relative pb-14 pt-10 sm:pb-18 sm:pt-14">
          <Link href={href(locale, "/resources")} className="text-sm font-semibold text-muted hover:text-ink">
            ← {t.page.all}
          </Link>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Tag tone="pine">{t.page.categories[a.category]}</Tag>
            <span className="num text-sm text-muted">{fmt(t.page.minutes, { n: a.minutes })}</span>
          </div>
          <h1 className="display mt-5 max-w-4xl text-[2.4rem] sm:text-6xl">{a.title}</h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-muted">{a.description}</p>
          <p className="mt-7 text-sm font-semibold text-ink/80">{t.page.byline}</p>
        </div>
      </div>
      <Section>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-20">
          <article className="prose-x max-w-[68ch]">
            {a.sections.map((s) => (
              <section key={s.heading} className="mb-12">
                <h2 className="display text-2xl sm:text-3xl">{s.heading}</h2>
                {s.paragraphs.map((p) => (
                  <p key={p.slice(0, 32)} className="mt-5 text-lg leading-relaxed text-ink/85">
                    {p}
                  </p>
                ))}
                {s.list ? (
                  <ul className="mt-5 space-y-2.5 text-lg">
                    {s.list.map((li) => (
                      <li key={li} className="flex gap-3">
                        <Check className="mt-1.5 text-pine-700" />
                        {li}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
            <p className="border-t border-line pt-6 text-sm text-muted">
              {t.page.educational} {dict.site.common.noGuarantee}
            </p>
          </article>
          <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-line bg-card p-7">
              <Eyebrow className="text-pine-700">{t.page.takeaways}</Eyebrow>
              <ul className="mt-4 space-y-3">
                {a.takeaways.map((k) => (
                  <li key={k} className="border-t border-line pt-3 leading-relaxed first:border-0 first:pt-0">
                    {k}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-line bg-paper-2 p-7">
              <Eyebrow className="text-pine-700">{t.page.sources}</Eyebrow>
              <ul className="mt-4 space-y-2.5">
                {a.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="link-underline">
                      {s.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-muted">{t.page.sourcesNote}</p>
            </div>
          </aside>
        </div>
      </Section>
      <Section tone="paper-2">
        <h2 className="display text-4xl">{t.page.more}</h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {more.map((m) => (
            <li key={m.slug}>
              <Link href={href(locale, `/resources/${m.slug}`)} className="block h-full rounded-2xl border border-line bg-card p-6 transition-colors hover:bg-paper">
                <Tag>{t.page.categories[m.category]}</Tag>
                <h3 className="mt-4 text-xl font-medium">{m.title}</h3>
                <p className="mt-2 text-muted">{m.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
