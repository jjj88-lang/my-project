import Link from "next/link";
import { FinalCta } from "@/components/home/sections";
import { Arrow, PageHero, Section, Tag, fmt } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";
import { heroPhoto } from "@/components/site/HeroPhoto";

const PAGE_PHOTO = ["wisconsin", "harvard"];

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/resources", dict.resources.page.metaTitle, dict.resources.page.metaDescription);
}

export default async function ResourcesPage({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.resources;
  const [lead, ...rest] = t.articles;
  return (
    <>
      <PageHero media={heroPhoto(PAGE_PHOTO, dict)} eyebrow={t.page.eyebrow} title={t.page.title} body={t.page.body} />
      <Section>
        <Link href={href(locale, `/resources/${lead.slug}`)} className="reveal group grid gap-6 rounded-2xl border border-line bg-card p-8 transition-colors hover:bg-paper-2 sm:p-12 lg:grid-cols-[7fr_5fr] lg:items-end">
          <div>
            <Tag tone="accent">{t.page.categories[lead.category]}</Tag>
            <h2 className="display mt-5 text-4xl sm:text-6xl">{lead.title}</h2>
          </div>
          <div>
            <p className="text-lg leading-relaxed text-muted">{lead.description}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 font-medium text-pine-700">
              {dict.site.common.readMore}
              <Arrow className="transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((a) => (
            <li key={a.slug} className="reveal">
              <Link href={href(locale, `/resources/${a.slug}`)} className="group flex h-full flex-col rounded-2xl border border-line bg-card p-7 transition-colors hover:bg-paper-2">
                <div className="flex items-center justify-between gap-3">
                  <Tag>{t.page.categories[a.category]}</Tag>
                  <span className="num text-xs text-muted">{fmt(t.page.minutes, { n: a.minutes })}</span>
                </div>
                <h2 className="display mt-5 text-3xl">{a.title}</h2>
                <p className="mt-3 flex-1 leading-relaxed text-muted">{a.description}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-pine-700">
                  {dict.site.common.readMore}
                  <Arrow className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
