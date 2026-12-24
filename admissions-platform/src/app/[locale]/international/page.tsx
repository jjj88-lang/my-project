import { FinalCta } from "@/components/site/FinalCta";
import { Blocks } from "@/components/site/Blocks";
import { ButtonLink, PageHero } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";
import { heroPhoto } from "@/components/site/HeroPhoto";

const PAGE_PHOTO = "uc-berkeley";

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
      <PageHero media={heroPhoto(PAGE_PHOTO, dict)} eyebrow={t.eyebrow} title={t.title} body={t.body}>
        <ButtonLink href={href(locale, "/book")} arrow>
          {dict.site.nav.book}
        </ButtonLink>
        <ButtonLink href={href(locale, "/pricing")} variant="ghost">
          {dict.site.nav.pricing}
        </ButtonLink>
      </PageHero>
      {/* "Support built for applicants abroad" opens on a wide shot. */}
      <Blocks blocks={t.blocks} dict={dict} scenes={{ 1: "nyu" }} />
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
