import { Readiness } from "@/components/tools/Readiness";
import { ButtonLink, PageHero, Section } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";
import { Island } from "@/components/site/Island";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/tools/readiness", dict.tools.readiness.metaTitle, dict.tools.readiness.metaDescription);
}

export default async function Page({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.tools;
  return (
    <>
      <PageHero eyebrow={t.readiness.eyebrow} title={t.readiness.title} body={t.readiness.body} />
      <Section className="!pt-12">
        <Island name="Readiness" component={Readiness} props={{ t: t.readiness, grades: t.grades, gradeLabel: t.gradeLabel, reset: t.page.reset, privacy: t.page.privacy }} />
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
