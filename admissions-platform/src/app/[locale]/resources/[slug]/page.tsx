import Link from "next/link";
import { notFound } from "next/navigation";
import { FinalCta } from "@/components/site/FinalCta";
import { Check, Out, Rise, Section, fmt } from "@/components/ui/primitives";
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
      {/* A page to read. The title is set like every other page's; the facts about the piece sit under it, not over it. */}
      <div className="container-x pb-12 pt-10 sm:pb-16 sm:pt-14">
        <Link href={href(locale, "/resources")} className="link-underline inline-block py-2.5 text-sm font-semibold">
          {t.page.all}
        </Link>
        <h1 className="display t-section mt-6 max-w-[15em]">
          <Rise text={a.title} />
        </h1>
        <p className="mt-7 max-w-[52ch] text-xl leading-relaxed text-ink/85">{a.description}</p>
        <p className="mt-6 text-sm text-muted">
          <span className="font-semibold text-lamp">{t.page.categories[a.category]}</span> · <span className="num">{fmt(t.page.minutes, { n: a.minutes })}</span> · {t.page.byline}
        </p>
      </div>
      <Section>
        <div className="grid gap-x-20 gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
          <article className="order-2 max-w-[68ch] lg:order-none">
            {a.sections.map((s) => (
              <section key={s.heading} className="mb-14">
                <h2 className="display text-3xl sm:text-4xl">{s.heading}</h2>
                {s.paragraphs.map((p) => (
                  <p key={p.slice(0, 32)} className="mt-5 text-lg leading-[1.7] text-ink/90">
                    {p}
                  </p>
                ))}
                {s.list ? (
                  <ul className="mt-6 border-t border-line text-lg">
                    {s.list.map((li) => (
                      <li key={li} className="flex gap-3 border-b border-line py-3">
                        <Check className="mt-1.5 text-lamp" />
                        {li}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
            <p className="border-t border-line pt-6 text-sm leading-relaxed text-muted">
              {t.page.educational} {dict.site.common.noGuarantee}
            </p>
          </article>
          {/* On a wide screen the two lists hold beside the piece while it is read. On a phone the wrapper steps aside
              (display: contents), so the key points come before the piece and the sources after it. */}
          <div className="contents lg:block lg:space-y-12 lg:self-start lg:sticky lg:top-28">
            <div className="order-1 lg:order-none">
              <h2 className="kicker">{t.page.takeaways}</h2>
              <ul className="mt-3 border-t border-line">
                {a.takeaways.map((k) => (
                  <li key={k} className="border-b border-line py-3.5 text-lg leading-snug">
                    {k}
                  </li>
                ))}
              </ul>
            </div>
            <div className="order-3 lg:order-none">
              <h2 className="kicker">{t.page.sources}</h2>
              <ul className="mt-3 border-t border-line">
                {a.sources.map((s) => (
                  <li key={s.url} className="border-b border-line">
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="group flex min-h-12 items-center justify-between gap-4 py-2.5 transition-colors duration-200 hover:text-lamp">
                      <span>{s.label}</span>
                      <Out className="text-lamp" />
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 max-w-[52ch] text-xs leading-relaxed text-muted">{t.page.sourcesNote}</p>
            </div>
          </div>
        </div>
      </Section>
      {/* More to read, as lines, the way the contents page lists them. */}
      <Section tone="paper-2" labelledBy="more-guides">
        <h2 id="more-guides" className="display text-5xl">
          {t.page.more}
        </h2>
        <ul className="mt-10 border-t border-line">
          {more.map((m) => (
            <li key={m.slug} className="border-b border-line">
              <Link href={href(locale, `/resources/${m.slug}`)} className="group grid gap-x-12 gap-y-2 py-6 sm:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] sm:items-baseline">
                <h3 className="display text-3xl transition-colors duration-200 group-hover:text-lamp lg:text-4xl">{m.title}</h3>
                <div>
                  <p className="max-w-[52ch] leading-relaxed text-muted">{m.description}</p>
                  <p className="mt-2 text-sm font-semibold text-lamp">
                    {t.page.categories[m.category]} · <span className="num">{fmt(t.page.minutes, { n: m.minutes })}</span>
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
