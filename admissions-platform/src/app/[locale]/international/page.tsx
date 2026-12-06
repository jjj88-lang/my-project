import { FinalCta } from "@/components/home/sections";
import { Blocks } from "@/components/site/Blocks";
import { ButtonLink, PageHero } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.pages.international;
  return pageMeta(locale, "/international", t.metaTitle, t.metaDescription);
}

export default async function InternationalPage({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.pages.international;
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body}>
        <ButtonLink href={href(locale, "/book")} arrow>
          {dict.site.nav.book}
        </ButtonLink>
        <ButtonLink href={href(locale, "/pricing")} variant="ghost-dark">
          {dict.site.nav.pricing}
        </ButtonLink>
      </PageHero>
      <Blocks blocks={t.blocks} />
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
