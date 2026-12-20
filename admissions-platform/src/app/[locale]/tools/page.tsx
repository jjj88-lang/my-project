import Link from "next/link";
import { FinalCta } from "@/components/site/FinalCta";
import { PageHero, Section } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";
import { heroPhoto } from "@/components/site/HeroPhoto";

const PAGE_PHOTO = ["case-western", "penn"];

const CARDS = [
  ["explorer", "/colleges"],
  ["compare", "/colleges/compare"],
  ["readiness", "/tools/readiness"],
  ["timeline", "/tools/timeline"],
  ["score", "/tools/score-planner"],
  ["checklist", "/tools/checklist"],
] as const;

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/tools", dict.tools.page.metaTitle, dict.tools.page.metaDescription);
}

export default async function ToolsPage({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.tools.page;
  return (
    <>
      <PageHero media={heroPhoto(PAGE_PHOTO, dict)} eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <Section>
        <ul className="border-t border-line">
          {CARDS.map(([key, path]) => (
            <li key={key} className="border-b border-line">
              <Link href={href(locale, path)} className="group grid gap-x-12 gap-y-2 py-6 sm:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] sm:items-baseline">
                <h2 className="display text-5xl transition-colors duration-200 group-hover:text-lamp">{t.cards[key].title}</h2>
                <p className="max-w-[52ch] leading-relaxed text-muted">{t.cards[key].body}</p>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-[60ch] text-sm text-muted">{t.privacy}</p>
      </Section>
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
