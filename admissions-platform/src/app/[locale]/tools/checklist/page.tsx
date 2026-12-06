import { Checklist } from "@/components/tools/Checklist";
import { colleges } from "@/lib/colleges";
import { ButtonLink, PageHero, Section } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";
import { Island } from "@/components/site/Island";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/tools/checklist", dict.tools.checklist.metaTitle, dict.tools.checklist.metaDescription);
}

export default async function Page({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.tools;
  return (
    <>
      <PageHero eyebrow={t.checklist.eyebrow} title={t.checklist.title} body={t.checklist.body} />
      <Section className="!pt-12">
        <Island
          name="Checklist"
          component={Checklist}
          props={{ t: t.checklist, options: [...colleges].sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ slug: c.slug, name: c.name, url: c.websiteUrl })) }}
        />
        <p className="mt-6 text-xs text-muted">{t.page.privacy}</p>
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
