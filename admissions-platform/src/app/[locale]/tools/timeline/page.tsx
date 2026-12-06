import { Timeline } from "@/components/tools/Timeline";
import { ButtonLink, PageHero, Section } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";
import { Island } from "@/components/site/Island";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/tools/timeline", dict.tools.timeline.metaTitle, dict.tools.timeline.metaDescription);
}

export default async function Page({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.tools;
  return (
    <>
      <PageHero eyebrow={t.timeline.eyebrow} title={t.timeline.title} body={t.timeline.body} />
      <Section className="!pt-12">
        <Island name="Timeline" component={Timeline} props={{ t: t.timeline, grades: t.grades, print: t.page.print }} />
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
