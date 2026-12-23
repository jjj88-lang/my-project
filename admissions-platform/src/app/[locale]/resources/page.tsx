import Link from "next/link";
import { FinalCta } from "@/components/site/FinalCta";
import { PageHero, Section, fmt } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";
import { heroPhoto } from "@/components/site/HeroPhoto";

const PAGE_PHOTO = ["uva", "harvard"];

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
      {/* The guides as a contents page: the first set large, the rest as lines to read down. */}
      <Section>
        <Link href={href(locale, `/resources/${lead.slug}`)} className="group grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <div>
            <p className="kicker">
              {t.page.categories[lead.category]} · <span className="num">{fmt(t.page.minutes, { n: lead.minutes })}</span>
            </p>
            <h2 className="display t-section mt-3 transition-colors duration-200 group-hover:text-lamp">{lead.title}</h2>
          </div>
          <p className="max-w-[52ch] text-lg leading-relaxed text-muted">{lead.description}</p>
        </Link>
        <ul className="mt-14 border-t border-line">
          {rest.map((a) => (
            <li key={a.slug} className="border-b border-line">
              <Link href={href(locale, `/resources/${a.slug}`)} className="group grid gap-x-12 gap-y-2 py-6 sm:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] sm:items-baseline">
                <h2 className="display text-3xl transition-colors duration-200 group-hover:text-lamp lg:text-4xl">{a.title}</h2>
                <div>
                  <p className="max-w-[52ch] leading-relaxed text-muted">{a.description}</p>
                  <p className="mt-2 text-sm font-semibold text-lamp">
                    {t.page.categories[a.category]} · <span className="num">{fmt(t.page.minutes, { n: a.minutes })}</span>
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
