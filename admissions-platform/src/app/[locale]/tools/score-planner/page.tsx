import { ScorePlanner } from "@/components/tools/ScorePlanner";
import { slim } from "@/components/colleges/types";
import { colleges, dataLabels } from "@/lib/colleges";
import { ButtonLink, PageHero, Section } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";
import { Island } from "@/components/site/Island";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/tools/score-planner", dict.tools.score.metaTitle, dict.tools.score.metaDescription);
}

export default async function Page({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.tools;
  return (
    <>
      <PageHero eyebrow={t.score.eyebrow} title={t.score.title} body={t.score.body} />
      <Section className="!pt-12">
        <Island name="ScorePlanner" component={ScorePlanner} props={{ t: t.score, rows: colleges.map((c) => slim(c, null)), year: String(dataLabels.admissionsYear ?? "") }} />
        <p className="mt-4 text-xs text-muted">{t.page.privacy}</p>
        <div className="no-print mt-12 flex flex-wrap gap-3 border-t border-line pt-8">
          <ButtonLink href={href(locale, "/book")} arrow>
            {dict.site.nav.book}
          </ButtonLink>
          <ButtonLink href={href(locale, "/tools")} variant="ghost">
            {dict.site.nav.tools}
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
