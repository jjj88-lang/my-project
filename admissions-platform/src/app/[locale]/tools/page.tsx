import Link from "next/link";
import { FinalCta } from "@/components/home/sections";
import { Arrow, PageHero, Section } from "@/components/ui/primitives";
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
        <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {CARDS.map(([key, path], i) => (
            <li key={key} className="reveal bg-card">
              <Link href={href(locale, path)} className="group flex h-full flex-col p-8 transition-colors hover:bg-paper-2">
                <span className="num text-sm text-pine-700">{String(i + 1).padStart(2, "0")}</span>
                <h2 className="display mt-4 text-3xl">{t.cards[key].title}</h2>
                <p className="mt-3 flex-1 leading-relaxed text-muted">{t.cards[key].body}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-pine-700">
                  {t.open}
                  <Arrow className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-muted">{t.privacy}</p>
      </Section>
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
